import { z } from "zod";

export const bdPhoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/;

export function normalizeBdPhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("8801") && digits.length === 13) {
    return digits.slice(2);
  }
  return digits;
}

export const bdPhoneSchema = z
  .string()
  .trim()
  .transform((v) => normalizeBdPhone(v))
  .refine((v) => /^01[3-9]\d{8}$/.test(v), {
    message: "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (01XXXXXXXXX)",
  });

export const trackOrderSchema = z.object({
  orderCode: z.string().trim().min(4, "অর্ডার কোড দিন / Enter your order code").max(30),
  phone: bdPhoneSchema,
});

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: bdPhoneSchema,
  businessName: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().min(5).max(1500),
});

export const customFeatureItemSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(300).optional().default(""),
});

export const createOrderSchema = z.object({
  idempotencyKey: z.string().trim().min(8).max(80),
  draftToken: z.string().trim().max(80).optional().default(""),
  templateSlug: z.string().trim().min(1).max(80),
  packageSlug: z.string().trim().min(1).max(80),
  featureSlugs: z.array(z.string().trim().min(1)).default([]),
  customFeatures: z.array(customFeatureItemSchema).max(20).optional().default([]),
  couponCode: z.string().trim().max(40).optional().default(""),
  config: z.record(z.string(), z.unknown()).default({}),
  customerName: z.string().trim().min(2, "আপনার নাম দিন").max(120),
  phone: bdPhoneSchema,
  whatsapp: bdPhoneSchema,
  email: z
    .string()
    .trim()
    .email("সঠিক ইমেইল দিন")
    .optional()
    .or(z.literal("")),
  district: z.string().trim().min(2, "জেলার নাম দিন").max(80),
  preferredContactTime: z.string().trim().max(80).optional().default(""),
  businessName: z.string().trim().min(2, "দোকান বা ব্যবসার নাম দিন").max(160),
  businessType: z.string().trim().max(80).optional().default(""),
  domainChoice: z.enum(["has_domain", "need_domain"]),
  domainName: z.string().trim().max(160).optional().default(""),
  domainSuggestions: z.array(z.string().trim().max(120)).max(3).optional().default([]),
  payLater: z.boolean().default(false),
  paymentMethodSlug: z.string().trim().max(80).optional().default(""),
  senderNumber: z.string().trim().max(30).optional().default(""),
  trxid: z.string().trim().max(80).optional().default(""),
  paidAmount: z.number().int().min(0).max(500000).optional().default(0),
  paymentScreenshotPath: z.string().trim().max(300).optional().default(""),
  customerNotes: z.string().trim().max(1500).optional().default(""),
  agreedToTerms: z.literal(true, {
    errorMap: () => ({ message: "শর্তাবলিতে সম্মতি দিন" }),
  }),
  turnstileToken: z.string().optional().default(""),
  tracking: z
    .object({
      utm_source: z.string().max(120).optional(),
      utm_medium: z.string().max(120).optional(),
      utm_campaign: z.string().max(120).optional(),
      utm_content: z.string().max(120).optional(),
      utm_term: z.string().max(120).optional(),
      fbclid: z.string().max(255).optional(),
      fbp: z.string().max(255).optional(),
      fbc: z.string().max(255).optional(),
      event_id: z.string().max(120).optional(),
    })
    .optional()
    .default({}),
});
