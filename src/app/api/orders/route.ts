import { NextResponse } from "next/server";
import { createOrderSchema } from "@/lib/schemas";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { isSupabaseConfigured, getPublicEnv } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { normalizePackageRow } from "@/lib/catalog";
import { calculateOrderPricing, type CouponSpec } from "@/lib/pricing";
import { getCurrentClientSession } from "@/lib/clientAuth";
import { tryVerifyOrderPaymentFromSms } from "@/lib/smsParser";
import { buildOrderPrompt } from "@/lib/promptGenerator";
import { sendTeamEmail } from "@/lib/email";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { sendMetaCapiOrderEvents } from "@/lib/metaCapi";
import type { CustomizerState } from "@/customizer/types";

const seenIdempotencyKeys = new Map<string, { orderCode: string; trackToken: string }>();

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const ipLimit = await checkRateLimit(`order-ip:${ip}`, 10, 15);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Too many order attempts. Please wait a few minutes." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request JSON" }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check all required fields." },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const phoneLimit = await checkRateLimit(`order-phone:${input.phone}`, 6, 30);
  if (!phoneLimit.allowed) {
    return NextResponse.json(
      { error: "Too many recent orders for this phone number." },
      { status: 429 }
    );
  }

  const turnstileOk = await verifyTurnstileToken(input.turnstileToken, ip);
  if (!turnstileOk) {
    return NextResponse.json(
      { error: "Human verification failed. Please complete the Turnstile check." },
      { status: 400 }
    );
  }

  const existingMemory = seenIdempotencyKeys.get(input.idempotencyKey);
  if (existingMemory) {
    return NextResponse.json(existingMemory);
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database is not connected yet. Add Supabase keys to .env.local and run migrations first.",
      },
      { status: 503 }
    );
  }

  try {
    const admin = createSupabaseAdminClient();

    // 1. Load authoritative template, package, features, payment methods, and settings from DB
    const [
      { data: templateRow },
      { data: packageRow },
      { data: pkgFeatures },
      { data: allFeatures },
      { data: paymentMethods },
      { data: settingsRows },
    ] = await Promise.all([
      admin.from("templates").select("*").eq("slug", input.templateSlug).eq("is_active", true).maybeSingle(),
      admin.from("packages").select("*").eq("slug", input.packageSlug).eq("is_active", true).maybeSingle(),
      admin.from("package_features").select("package_id, feature_id"),
      admin.from("features").select("*").eq("is_active", true),
      admin.from("payment_methods").select("*").eq("is_active", true).order("sort_order", { ascending: true }),
      admin.from("settings").select("key, value"),
    ]);

    if (!templateRow || !packageRow || !allFeatures) {
      return NextResponse.json(
        { error: "Selected template or package is unavailable." },
        { status: 400 }
      );
    }

    const settingsMap = new Map<string, unknown>();
    (settingsRows ?? []).forEach((s: { key: string; value: unknown }) => settingsMap.set(s.key, s.value));

    const advancePercent =
      typeof settingsMap.get("advance_percent") === "number"
        ? (settingsMap.get("advance_percent") as number)
        : 50;
    const payLaterEnabled = settingsMap.get("pay_later_enabled") !== false;
    const masterPrompt =
      typeof settingsMap.get("master_build_prompt") === "string"
        ? (settingsMap.get("master_build_prompt") as string)
        : null;

    if (input.payLater && !payLaterEnabled) {
      return NextResponse.json(
        { error: "Advance payment is currently required to submit an order." },
        { status: 400 }
      );
    }

    // Validate payment details when not payLater
    let selectedMethod: { id: string; name: string; require_trxid: boolean; require_screenshot: boolean } | null = null;
    if (!input.payLater) {
      selectedMethod =
        (paymentMethods ?? []).find((m: { slug: string }) => m.slug === input.paymentMethodSlug) ??
        null;
      if (!selectedMethod) {
        return NextResponse.json({ error: "Please select a payment method." }, { status: 400 });
      }
      if (!input.senderNumber || input.senderNumber.trim().length < 6) {
        return NextResponse.json({ error: "Please enter the sender number." }, { status: 400 });
      }
      if (selectedMethod.require_trxid && (!input.trxid || input.trxid.trim().length < 4)) {
        return NextResponse.json({ error: "Please enter the transaction ID (TrxID)." }, { status: 400 });
      }
      if (selectedMethod.require_screenshot && !input.paymentScreenshotPath) {
        return NextResponse.json({ error: "Please upload the payment screenshot." }, { status: 400 });
      }
    }

    // 2. Recalculate prices strictly on server (package quota + domain fee + custom features + coupon)
    const packageFeatureIds = (pkgFeatures ?? [])
      .filter((pf: { package_id: string }) => pf.package_id === packageRow.id)
      .map((pf: { feature_id: string }) => pf.feature_id);

    const featureBySlug = new Map(
      allFeatures.map((f: { slug: string; id: string }) => [f.slug, f])
    );
    const chosenFeatureRows = Array.from(new Set(input.featureSlugs))
      .map((slug) => featureBySlug.get(slug))
      .filter((f): f is (typeof allFeatures)[number] => Boolean(f));

    let appliedCoupon: CouponSpec | null = null;
    let appliedCouponId: string | null = null;
    if (input.couponCode && input.couponCode.trim().length >= 2) {
      const { data: couponRow } = await admin
        .from("coupons")
        .select("*")
        .ilike("code", input.couponCode.trim())
        .eq("is_active", true)
        .maybeSingle();

      const notExpired =
        !couponRow?.expires_at || new Date(couponRow.expires_at).getTime() >= Date.now();
      const underUses =
        couponRow?.max_uses === null ||
        couponRow?.max_uses === undefined ||
        couponRow.used_count < couponRow.max_uses;

      if (couponRow && notExpired && underUses) {
        appliedCouponId = couponRow.id;
        appliedCoupon = {
          code: String(couponRow.code).toUpperCase(),
          discount_type: couponRow.discount_type,
          discount_value: couponRow.discount_value,
          applies_to: couponRow.applies_to,
          min_order_amount: couponRow.min_order_amount ?? 0,
        };
      }
    }

    const normalizedPkg = normalizePackageRow(
      packageRow as Record<string, unknown>,
      packageFeatureIds
    );
    const customFeatures = (input.customFeatures ?? []).map((cf) => ({
      title: cf.title,
      description: cf.description ?? "",
    }));

    const pricing = calculateOrderPricing({
      selectedPackage: normalizedPkg,
      selectedFeatureIds: chosenFeatureRows.map((f) => f.id),
      allFeatures,
      customFeaturesCount: customFeatures.length,
      domainChoice: input.domainChoice,
      coupon: appliedCoupon,
      advancePercent,
    });

    const clientSession = await getCurrentClientSession();
    const eventId = input.tracking?.event_id || crypto.randomUUID();
    const paymentStatus = input.payLater ? "pay_later" : "submitted";
    const orderStatus = input.payLater ? "new" : "payment_pending";

    // 3. Insert order (generate_order_code() creates unique FM-YYMM-NNNN)
    const { data: createdOrder, error: orderError } = await admin
      .from("orders")
      .insert({
        client_user_id: clientSession?.userId ?? null,
        customer_name: input.customerName,
        phone: input.phone,
        whatsapp: input.whatsapp,
        email: input.email || null,
        district: input.district,
        preferred_contact_time: input.preferredContactTime,
        business_name: input.businessName,
        business_type: input.businessType || templateRow.shop_type,
        template_id: templateRow.id,
        package_id: packageRow.id,
        config: input.config,
        domain_choice: input.domainChoice,
        domain_name: input.domainChoice === "has_domain" ? input.domainName || null : null,
        domain_suggestions:
          input.domainChoice === "need_domain" ? input.domainSuggestions.filter(Boolean) : [],
        domain_fee: pricing.domainFee,
        coupon_code: appliedCoupon?.code ?? null,
        custom_features: customFeatures,
        subtotal: pricing.packagePrice,
        addons_total: pricing.addonsTotal,
        discount_total: pricing.discountTotal,
        total: pricing.total,
        advance_amount: pricing.advanceAmount,
        payment_status: paymentStatus,
        status: orderStatus,
        customer_notes: input.customerNotes || null,
        utm_source: input.tracking?.utm_source ?? null,
        utm_medium: input.tracking?.utm_medium ?? null,
        utm_campaign: input.tracking?.utm_campaign ?? null,
        utm_content: input.tracking?.utm_content ?? null,
        utm_term: input.tracking?.utm_term ?? null,
        fbclid: input.tracking?.fbclid ?? null,
        fbp: input.tracking?.fbp ?? null,
        fbc: input.tracking?.fbc ?? null,
        event_id: eventId,
      })
      .select("id, order_code, track_token")
      .single();

    if (orderError || !createdOrder) {
      return NextResponse.json({ error: "Could not create order. Please try again." }, { status: 500 });
    }

    const receiptNumber = createdOrder.order_code.replace(/^FM-/, "RCP-");
    await admin.from("orders").update({ receipt_number: receiptNumber }).eq("id", createdOrder.id);

    if (appliedCouponId) {
      const { data: currCoupon } = await admin
        .from("coupons")
        .select("used_count")
        .eq("id", appliedCouponId)
        .single();
      if (currCoupon) {
        await admin
          .from("coupons")
          .update({ used_count: (currCoupon.used_count ?? 0) + 1 })
          .eq("id", appliedCouponId);
      }
    }

    // 4. Insert order_features snapshot
    const chargedSet = new Set(pricing.chargedFeatureIds);
    const includedSet = new Set(packageFeatureIds);
    const effectiveFeatures = allFeatures.filter(
      (f: { id: string }) =>
        includedSet.has(f.id) || chosenFeatureRows.some((cf) => cf.id === f.id)
    );

    if (effectiveFeatures.length > 0) {
      await admin.from("order_features").insert(
        effectiveFeatures.map((f: { id: string; addon_price: number }) => ({
          order_id: createdOrder.id,
          feature_id: f.id,
          price_at_order: chargedSet.has(f.id) ? f.addon_price : 0,
        }))
      );
    }

    // 5. Insert order_payments record & attempt automated SMS TrxID verification immediately
    if (!input.payLater && selectedMethod) {
      await admin.from("order_payments").insert({
        order_id: createdOrder.id,
        method_id: selectedMethod.id,
        sender_number: input.senderNumber,
        trxid: input.trxid,
        amount: input.paidAmount || pricing.advanceAmount,
        screenshot_path: input.paymentScreenshotPath || null,
      });

      if (input.trxid && input.trxid.trim().length >= 4) {
        await tryVerifyOrderPaymentFromSms(admin, {
          orderId: createdOrder.id,
          trxid: input.trxid,
          expectedAmount: input.paidAmount || pricing.advanceAmount,
        });
      }
    }

    // 6. Link/move uploaded customizer draft files into order_uploads
    const cfg = input.config as Partial<CustomizerState>;
    const pendingFiles: Array<{ kind: "logo" | "product" | "other"; path: string; name: string }> = [];
    if (cfg.logoStoragePath && !cfg.logoStoragePath.startsWith("local-")) {
      pendingFiles.push({ kind: "logo", path: cfg.logoStoragePath, name: "logo" });
    }
    if (cfg.heroStoragePath && !cfg.heroStoragePath.startsWith("local-")) {
      pendingFiles.push({ kind: "other", path: cfg.heroStoragePath, name: "hero-banner" });
    }
    if (Array.isArray(cfg.sampleProducts)) {
      cfg.sampleProducts.forEach((p, idx) => {
        if (p?.storagePath && !p.storagePath.startsWith("local-")) {
          pendingFiles.push({ kind: "product", path: p.storagePath, name: p.name || `product-${idx + 1}` });
        }
      });
    }

    const recordedUploads: Array<{ kind: string; file_name: string; storage_path: string }> = [];
    for (const fileItem of pendingFiles) {
      const fileNamePart = fileItem.path.split("/").pop() ?? "asset";
      const targetPath = `orders/${createdOrder.order_code}/${fileItem.kind}/${fileNamePart}`;
      let finalPath = fileItem.path;
      try {
        const { error: moveError } = await admin.storage
          .from("order-uploads")
          .move(fileItem.path, targetPath);
        if (!moveError) finalPath = targetPath;
      } catch {
        // Keep original path if move is not needed
      }
      recordedUploads.push({
        kind: fileItem.kind,
        file_name: fileItem.name,
        storage_path: finalPath,
      });
    }

    if (recordedUploads.length > 0) {
      await admin.from("order_uploads").insert(
        recordedUploads.map((u) => ({
          order_id: createdOrder.id,
          kind: u.kind as "logo" | "product" | "other",
          storage_path: u.storage_path,
          file_name: u.file_name,
        }))
      );
    }

    // 7. Generate AI Build Prompt v1 (A-to-Z client selections, server-only)
    const promptContent = buildOrderPrompt({
      masterTemplate: masterPrompt,
      orderCode: createdOrder.order_code,
      receiptNumber,
      customerName: input.customerName,
      phone: input.phone,
      whatsapp: input.whatsapp,
      email: input.email,
      district: input.district,
      preferredContactTime: input.preferredContactTime,
      businessName: input.businessName,
      businessType: input.businessType || templateRow.shop_type,
      templateName: templateRow.name_en,
      templateSnippet: templateRow.prompt_snippet || "",
      packageName: normalizedPkg.name_en,
      packagePrice: pricing.packagePrice,
      afterServiceMonths: normalizedPkg.after_service_months,
      includesDomain: normalizedPkg.includes_domain,
      domainFee: pricing.domainFee,
      couponCode: appliedCoupon?.code ?? null,
      discountTotal: pricing.discountTotal,
      totalAmount: pricing.total,
      advanceAmount: pricing.advanceAmount,
      paymentStatus: paymentStatus,
      paymentMethodName: selectedMethod?.name ?? (input.payLater ? "Pay Later" : "MFS"),
      trxid: input.trxid || null,
      senderNumber: input.senderNumber || null,
      config: cfg,
      features: effectiveFeatures,
      customFeatures,
      paymentMethodsForSite: ["Cash on Delivery", "bKash / Nagad TrxID + Auto Verification"],
      domainChoice: input.domainChoice,
      domainName: input.domainName,
      domainSuggestions: input.domainSuggestions,
      customerNotes: input.customerNotes,
      uploads: recordedUploads,
    });

    await admin.from("order_prompts").insert({
      order_id: createdOrder.id,
      version: 1,
      content: promptContent,
      source: "generated",
    });

    // 8. Notify team by email & fire Meta CAPI Purchase/Lead
    const { siteUrl } = getPublicEnv();
    await Promise.all([
      sendTeamEmail({
        subject: `[New Forma Order] ${createdOrder.order_code} — ${input.businessName} (৳${pricing.total})`,
        text: [
          `Order Code: ${createdOrder.order_code}`,
          `Business: ${input.businessName}`,
          `Customer: ${input.customerName} (${input.phone})`,
          `Template: ${templateRow.name_en}`,
          `Package: ${packageRow.name_en}`,
          `Total: ৳${pricing.total} (Advance: ৳${pricing.advanceAmount})`,
          `Payment Status: ${paymentStatus}`,
          `Open in Admin: ${siteUrl}/admin/orders/${createdOrder.id}`,
        ].join("\n"),
      }),
      sendMetaCapiOrderEvents({
        pixelId: typeof settingsMap.get("meta_pixel_id") === "string" ? (settingsMap.get("meta_pixel_id") as string) : "",
        accessToken: typeof settingsMap.get("capi_access_token") === "string" ? (settingsMap.get("capi_access_token") as string) : "",
        eventId,
        orderCode: createdOrder.order_code,
        total: pricing.total,
        phone: input.phone,
        email: input.email,
        fbp: input.tracking?.fbp,
        fbc: input.tracking?.fbc,
        clientIp: ip,
        userAgent: request.headers.get("user-agent") ?? "",
        sourceUrl: `${siteUrl}/order`,
      }),
    ]);

    const result = {
      orderCode: createdOrder.order_code,
      trackToken: createdOrder.track_token,
      total: pricing.total,
      advanceAmount: pricing.advanceAmount,
      eventId,
    };
    seenIdempotencyKeys.set(input.idempotencyKey, {
      orderCode: result.orderCode,
      trackToken: result.trackToken,
    });

    const response = NextResponse.json(result);
    response.cookies.set(
      "forma_last_order",
      `${createdOrder.order_code}:${createdOrder.track_token}`,
      { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 }
    );
    return response;
  } catch (err) {
    console.error("Order creation error:", err);
    return NextResponse.json({ error: "Server error creating order" }, { status: 500 });
  }
}
