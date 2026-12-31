"use client";

import { useEffect } from "react";

const COOKIE_NAME = "rf_attr";
const COOKIE_DAYS = 30;
const SITE_HOST = "resin-factory.com";

export type Attribution = {
  source: string;
  landing: string;
  ref: string;
  at: string;
};

/** 按外部 referrer 域名精准归类渠道 */
function classifyHost(hostname: string): string {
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

/** 根据 URL 点击 ID / UTM 参数 / 外部 referrer 判定本次访问来源 */
function detectVisit(): { source: string; ref: string } {
  const params = new URLSearchParams(window.location.search);
  const utmSource = (params.get("utm_source") || "").trim();
  const utmMedium = (params.get("utm_medium") || "").trim();
  const utmCampaign = (params.get("utm_campaign") || "").trim();

  // 1. 付费广告点击 ID（优先级最高，精准区分 Google SEO 与 Google Ads）
  if (params.get("gclid") || params.get("gbraid") || params.get("wbraid")) {
    const detail = utmCampaign ? `gclid · ${utmCampaign}` : "gclid";
    return { source: "Google Ads", ref: detail };
  }
  if (params.get("msclkid")) {
    return { source: "Bing Ads", ref: utmCampaign ? `msclkid · ${utmCampaign}` : "msclkid" };
  }
  if (params.get("fbclid")) {
    return { source: "Meta Ads", ref: utmCampaign ? `fbclid · ${utmCampaign}` : "fbclid" };
  }
  if (params.get("ttclid")) {
    return { source: "TikTok Ads", ref: utmCampaign ? `ttclid · ${utmCampaign}` : "ttclid" };
  }

  // 2. UTM 参数（捕获 ChatGPT ?utm_source=chatgpt.com、Perplexity、邮件、定向推广）
  if (utmSource) {
    const us = utmSource.toLowerCase();
    const um = utmMedium.toLowerCase();
    const utmDetail = [utmSource, utmMedium, utmCampaign].filter(Boolean).join(" / ");
    if (us.includes("chatgpt") || us.includes("openai")) return { source: "ChatGPT", ref: utmDetail };
    if (us.includes("perplexity")) return { source: "Perplexity", ref: utmDetail };
    if (us.includes("claude")) return { source: "Claude", ref: utmDetail };
    if (us.includes("gemini")) return { source: "Gemini", ref: utmDetail };
    if (us.includes("google") && (um.includes("cpc") || um.includes("ppc") || um.includes("paid"))) {
      return { source: "Google Ads", ref: utmDetail };
    }
    if (us.includes("reddit")) return { source: "Reddit", ref: utmDetail };
    if (us.includes("youtube")) return { source: "YouTube", ref: utmDetail };
    return { source: `UTM: ${utmSource}`, ref: utmDetail };
  }

  // 3. 外部 HTTP Referrer（排除本站站内跳转）
  try {
    const rawRef = document.referrer;
    if (rawRef) {
      const host = new URL(rawRef).hostname.toLowerCase();
      if (host && !host.includes(SITE_HOST)) {
        return { source: classifyHost(host), ref: host.replace(/^www\./, "") };
      }
    }
  } catch {
    /* ignore malformed referrer */
  }

  return { source: "Direct", ref: "" };
}

/** 从 Cookie 安全读取已记录的首次来源归因 */
export function readAttribution(): Attribution {
  const fallback: Attribution = {
    source: "Direct",
    landing: typeof window !== "undefined" ? window.location.pathname : "",
    ref: "",
    at: "",
  };
  if (typeof document === "undefined") return fallback;
  try {
    const pair = document.cookie.split("; ").find((c) => c.startsWith(COOKIE_NAME + "="));
    if (!pair) return fallback;
    const raw = decodeURIComponent(pair.slice(COOKIE_NAME.length + 1));
    const parsed = JSON.parse(raw) as Partial<Attribution>;
    return {
      source: parsed.source || "Direct",
      landing: parsed.landing || fallback.landing,
      ref: parsed.ref || "",
      at: parsed.at || "",
    };
  } catch {
    return fallback;
  }
}

function writeAttribution(attr: Attribution) {
  const maxAge = COOKIE_DAYS * 24 * 60 * 60;
  const expires = new Date(Date.now() + maxAge * 1000).toUTCString();
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(JSON.stringify(attr))}; path=/; max-age=${maxAge}; expires=${expires}; SameSite=Lax`;
}

/**
 * 全站静默来源追踪器（V2）：
 * - 记录首次访问渠道（区分 Google Organic / Google Ads / ChatGPT / Perplexity / Reddit / YouTube 等）+ 首次落地页 + 首次访问日期
 * - 若此前仅记录为 Direct，后续带着真实外部渠道访问时允许升级覆盖，避免误判锁死 30 天
 */
export default function SourceTracker() {
  useEffect(() => {
    const hasCookie = document.cookie.split("; ").some((c) => c.startsWith(COOKIE_NAME + "="));
    const existing = hasCookie ? readAttribution() : null;
    const detected = detectVisit();

    // 已有真实外部首次来源 → 锁死不覆盖
    if (existing && existing.source !== "Direct") {
      return;
    }
    // 已有 Direct 且本次仍是 Direct → 不重复改写
    if (existing && detected.source === "Direct") {
      return;
    }

    const landing = window.location.pathname || "/";
    const today = new Date().toISOString().slice(0, 10);
    writeAttribution({
      source: detected.source,
      landing,
      ref: detected.ref,
      at: today,
    });
  }, []);

  return null;
}
