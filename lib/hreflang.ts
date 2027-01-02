import { locales, localeMeta, type Locale } from "@/i18n/settings";

const SITE_URL = "https://resin-factory.com";

/**
 * 为多语种页面生成完整的 canonical + 7 语种 hreflang + x-default alternates
 * path 例："/about" | "/products" | ""（首页）
 */
export function buildHreflangAlternates(lang: Locale, path: string) {
  const languages: Record<string, string> = {};
  for (const l of locales) {
    languages[localeMeta[l].htmlLang] = `${SITE_URL}/${l}${path}`;
  }
  languages["x-default"] = `${SITE_URL}/en${path}`;
  return {
    canonical: `${SITE_URL}/${lang}${path}`,
    languages,
  };
}
