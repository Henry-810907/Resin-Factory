import type { MetadataRoute } from "next";

/**
 * 自动生成 /robots.txt
 * - 拦截 Next.js App Router ?_rsc= 内部载荷，避免浪费抓取预算
 * - 明确放行主流搜索引擎与 AI 搜索爬虫（含 OAI-SearchBot / PerplexityBot / ChatGPT-User / ClaudeBot）
 */
export default function robots(): MetadataRoute.Robots {
  const SITE = "https://resin-factory.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/*?_rsc=*", "/api/"],
      },
      {
        userAgent: [
          "OAI-SearchBot",
          "ChatGPT-User",
          "GPTBot",
          "PerplexityBot",
          "ClaudeBot",
          "Google-Extended",
          "CCBot",
        ],
        allow: "/",
        disallow: ["/*?_rsc=*", "/api/"],
      },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
