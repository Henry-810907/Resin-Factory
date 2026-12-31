import type { MetadataRoute } from "next";
import { locales, localeMeta } from "@/i18n/settings";
import { BLOG_SLUGS } from "@/lib/blog-posts";
import { PRODUCT_PAGE_SLUGS } from "@/lib/product-pages";

const LAST_MODIFIED = new Date("2027-01-01T00:00:00.000Z");

const ROUTES: { path: string; changeFrequency: "weekly" | "monthly" | "yearly"; priority: number }[] = [
  { path: "", changeFrequency: "weekly", priority: 1.0 },
  { path: "/products", changeFrequency: "monthly", priority: 0.9 },
  { path: "/portfolio", changeFrequency: "monthly", priority: 0.9 },
  { path: "/about", changeFrequency: "yearly", priority: 0.7 },
  { path: "/values", changeFrequency: "yearly", priority: 0.6 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.7 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.8 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/shipping", changeFrequency: "yearly", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const SITE = "https://resin-factory.com";

  const buildAlternates = (path: string) => {
    const languages: Record<string, string> = {};
    for (const l of locales) {
      languages[localeMeta[l].htmlLang] = `${SITE}/${l}${path}`;
    }
    languages["x-default"] = `${SITE}/en${path}`;
    return { languages };
  };

  const entries: MetadataRoute.Sitemap = [];

  // 主路由
  for (const lang of locales) {
    for (const r of ROUTES) {
      entries.push({
        url: `${SITE}/${lang}${r.path}`,
        lastModified: LAST_MODIFIED,
        changeFrequency: r.changeFrequency,
        priority: r.priority,
        alternates: buildAlternates(r.path),
      });
    }
  }

  // 9 大独立产品落地页 × 7 语言
  for (const lang of locales) {
    for (const slug of PRODUCT_PAGE_SLUGS) {
      const path = `/products/${slug}`;
      entries.push({
        url: `${SITE}/${lang}${path}`,
        lastModified: LAST_MODIFIED,
        changeFrequency: "monthly",
        priority: 0.85,
        alternates: buildAlternates(path),
      });
    }
  }

  // 博客详情
  for (const lang of locales) {
    for (const slug of BLOG_SLUGS) {
      const path = `/blog/${slug}`;
      entries.push({
        url: `${SITE}/${lang}${path}`,
        lastModified: LAST_MODIFIED,
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: buildAlternates(path),
      });
    }
  }

  // 英文专属深度对比页（GEO 客观数据资产）
  entries.push({
    url: `${SITE}/en/resources/custom-resin-manufacturers-compared`,
    lastModified: LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.85,
  });

  return entries;
}
