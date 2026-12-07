import type { MetadataRoute } from "next";
import { getPublicTemplates } from "@/lib/catalog";
import { getPublicEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { siteUrl } = getPublicEnv();
  const base = siteUrl.replace(/\/+$/, "");
  const templates = await getPublicTemplates();

  const staticRoutes = [
    "",
    "/templates",
    "/pricing",
    "/track",
    "/about",
    "/contact",
    "/terms",
    "/privacy",
    "/refund",
  ].map((route) => ({
    url: `${base}${route}`,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));

  const templateRoutes = templates.map((t) => ({
    url: `${base}/templates/${t.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...templateRoutes];
}
