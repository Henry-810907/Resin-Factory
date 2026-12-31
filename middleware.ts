import { NextRequest, NextResponse } from "next/server";
import { locales, defaultLocale } from "./i18n/settings";

const ATTR_COOKIE = "rf_attr";
const ATTR_MAX_AGE = 30 * 24 * 60 * 60; // 30 天
const SITE_HOST = "resin-factory.com";

function classifyRefHost(hostname: string): string {
  const h = hostname.toLowerCase().replace(/^www\./, "");
  if (h.includes("gemini.google.")) return "Gemini";
  if (h.includes("google.")) return "Google Organic";
  if (h.includes("bing.")) return "Bing Organic";
  if (h.includes("duckduckgo.")) return "DuckDuckGo";
  if (h.includes("yahoo.")) return "Yahoo";
  if (h.includes("startpage.")) return "Startpage";
  if (h.includes("yandex.")) return "Yandex";
  if (h.includes("baidu.")) return "Baidu";
  if (h.includes("chatgpt.") || h.includes("chat.openai.") || h.includes("openai.com")) return "ChatGPT";
  if (h.includes("perplexity.")) return "Perplexity";
  if (h.includes("claude.ai") || h.includes("anthropic.com")) return "Claude";
  if (h.includes("reddit.")) return "Reddit";
  if (h.includes("youtube.") || h.includes("youtu.be")) return "YouTube";
  if (h.includes("linkedin.")) return "LinkedIn";
  if (h.includes("facebook.") || h.includes("fb.com") || h.includes("m.facebook.")) return "Facebook";
  if (h.includes("instagram.")) return "Instagram";
  if (h.includes("tiktok.")) return "TikTok";
  if (h.includes("pinterest.")) return "Pinterest";
  if (h.includes("twitter.") || h === "x.com" || h.endsWith(".x.com")) return "X (Twitter)";
  if (h.includes("whatsapp.")) return "WhatsApp";
  if (h.includes("alibaba.")) return "Alibaba";
  if (h.includes("made-in-china.")) return "Made-in-China";
  return h;
}

/**
 * 服务端第一跳捕获取消 301 / JS 延迟丢失风险：
 * - 在 / -> /en 301 重定向或首访任意页面时，直接从 HTTP Referer + URL 参数写入 rf_attr Cookie
 * - 已有真实外部来源时锁死不覆盖；若原有仅 Direct 而本次有真实外部来源，则升级覆盖
 */
function attachServerAttribution(request: NextRequest, response: NextResponse, landingPath: string) {
  if (request.method !== "GET") return;

  let existingSource = "";
  const rawExisting = request.cookies.get(ATTR_COOKIE)?.value;
  if (rawExisting) {
    try {
      const parsed = JSON.parse(decodeURIComponent(rawExisting));
      existingSource = String(parsed?.source || "");
    } catch {
      existingSource = "";
    }
  }
  if (existingSource && existingSource !== "Direct") return;

  const sp = request.nextUrl.searchParams;
  const utmSource = (sp.get("utm_source") || "").trim();
  const utmMedium = (sp.get("utm_medium") || "").trim();
  const utmCampaign = (sp.get("utm_campaign") || "").trim();

  let source = "";
  let ref = "";

  if (sp.get("gclid") || sp.get("gbraid") || sp.get("wbraid")) {
    source = "Google Ads";
    ref = utmCampaign ? `gclid · ${utmCampaign}` : "gclid";
  } else if (sp.get("msclkid")) {
    source = "Bing Ads";
    ref = utmCampaign ? `msclkid · ${utmCampaign}` : "msclkid";
  } else if (sp.get("fbclid")) {
    source = "Meta Ads";
    ref = utmCampaign ? `fbclid · ${utmCampaign}` : "fbclid";
  } else if (sp.get("ttclid")) {
    source = "TikTok Ads";
    ref = utmCampaign ? `ttclid · ${utmCampaign}` : "ttclid";
  } else if (utmSource) {
    const us = utmSource.toLowerCase();
    const um = utmMedium.toLowerCase();
    ref = [utmSource, utmMedium, utmCampaign].filter(Boolean).join(" / ");
    if (us.includes("chatgpt") || us.includes("openai")) source = "ChatGPT";
    else if (us.includes("perplexity")) source = "Perplexity";
    else if (us.includes("claude")) source = "Claude";
    else if (us.includes("gemini")) source = "Gemini";
    else if (us.includes("google") && (um.includes("cpc") || um.includes("ppc") || um.includes("paid"))) source = "Google Ads";
    else if (us.includes("reddit")) source = "Reddit";
    else if (us.includes("youtube")) source = "YouTube";
    else source = `UTM: ${utmSource}`;
  } else {
    const rawRef = request.headers.get("referer") || "";
    if (rawRef) {
      try {
        const host = new URL(rawRef).hostname.toLowerCase();
        if (host && !host.includes(SITE_HOST) && host !== "localhost" && host !== "127.0.0.1") {
          source = classifyRefHost(host);
          ref = host.replace(/^www\./, "");
        }
      } catch {
        /* ignore malformed referer */
      }
    }
  }

  // 无外部来源且已有 Direct，不重复写；无 Cookie 时也不在纯 301 前急着写 Direct（交给落地页判断），有真实外部来源必写！
  if (!source) return;

  const payload = JSON.stringify({
    source,
    landing: landingPath || "/en",
    ref,
    at: new Date().toISOString().slice(0, 10),
  });
  response.cookies.set(ATTR_COOKIE, payload, {
    path: "/",
    maxAge: ATTR_MAX_AGE,
    sameSite: "lax",
  });
  // 防止 CDN 边缘节点把带有单个访客 Set-Cookie 的响应缓存给其他访客
  response.headers.set("Cache-Control", "private, no-store");
}

/**
 * 多语言重定向 + 注入 x-pathname 头(供 root layout 设置 <html lang dir>) + 首跳来源归因捕获
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hostname = request.headers.get("host") || "";
  const isLocal = hostname.startsWith("localhost") || hostname.startsWith("127.0.0.1");
  const lang = defaultLocale;

  // www 重定向到非 www，直接跳到带语言的首页
  if (!isLocal && hostname.startsWith("www.")) {
    const url = request.nextUrl.clone();
    url.protocol = "https";
    url.hostname = "resin-factory.com";
    url.port = "";

    const hasLocaleInPath = locales.some(
      (l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`)
    );
    url.pathname = hasLocaleInPath ? pathname : `/${lang}${pathname === "/" ? "" : pathname}`;

    const method = request.method;
    const isMutation = method !== "GET" && method !== "HEAD";
    const res = NextResponse.redirect(url, isMutation ? 307 : 301);
    attachServerAttribution(request, res, url.pathname);
    return res;
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);

  const hasLocale = locales.some(
    (l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`)
  );
  if (hasLocale) {
    const res = NextResponse.next({ request: { headers: requestHeaders } });
    attachServerAttribution(request, res, pathname);
    return res;
  }

  const url = request.nextUrl.clone();
  const looksLikeLocale = /^\/[a-z]{2,3}$/.test(pathname);
  const isValidLocale = locales.includes(pathname.slice(1) as any);
  const isInvalidLocale = looksLikeLocale && !isValidLocale;

  url.pathname = isInvalidLocale ? `/${lang}` : `/${lang}${pathname === "/" ? "" : pathname}`;
  if (!isLocal) {
    url.protocol = "https";
    url.hostname = "resin-factory.com";
    url.port = "";
  }

  const method = request.method;
  const isMutation = method !== "GET" && method !== "HEAD";
  const res = NextResponse.redirect(url, isMutation ? 307 : 301);
  attachServerAttribution(request, res, url.pathname);
  return res;
}

export const config = {
  matcher: [
    "/((?!_next|api|favicon\\.ico|robots\\.txt|sitemap\\.xml|llms\\.txt|og-image\\.jpg|icon\\.png|apple-touch-icon\\.png|.*\\..*).*)",
  ],
};
