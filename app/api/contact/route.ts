import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

// Node runtime(nodemailer 需要 Node API)
export const runtime = "nodejs";

// 全局 SMTP transport（连接池复用）
let transport: nodemailer.Transporter | null = null;

function getTransport() {
  if (!transport) {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) {
      throw new Error("SMTP env vars missing");
    }
    const port = Number(SMTP_PORT) || 465;
    transport = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
    });
  }
  return transport;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const cell = (k: string, v: string) =>
  `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#475569;background:#f8fafc;width:160px">${k}</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a">${v || "—"}</td></tr>`;

/* ---------------------------------------------------------------
 *  极简内存限流:每个 IP 在 10 分钟窗口内最多 3 次请求。
 *  Hostinger 单进程 Node,内存限流就够了。要更稳可换 Redis / Turnstile。
 * ------------------------------------------------------------- */
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 3;
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (arr.length >= RATE_MAX) {
    hits.set(ip, arr);
    return true;
  }
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 500) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t > RATE_WINDOW_MS)) hits.delete(k);
    }
  }
  return false;
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("cf-connecting-ip") ||  // 优先读取Cloudflare真实IP
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const country = (request.headers.get("cf-ipcountry") || "").trim().toUpperCase();
    if (rateLimited(ip)) {
      return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
    }

    const form = await request.formData();
    const get = (k: string) => String(form.get(k) ?? "").trim();

    // 蜜罐:机器人会填,真人不会 — 静默成功避免暴露反垃圾机制
    if (get("_honey")) return NextResponse.json({ ok: true });

    const fullName = get("full_name");
    const company = get("company");
    const email = get("email");
    const phone = get("phone");
    const productType = get("product_type");
    const quantity = get("quantity");
    const message = get("message");
    const lang = get("_lang") || "en";

    // 双保险：若旧缓存前端未提交追踪字段，服务端直接从 rf_attr Cookie 与 HTTP Referer 兜底读取
    let cookieAttr: { source?: string; landing?: string; ref?: string; at?: string } = {};
    const rawAttrCookie = request.cookies.get("rf_attr")?.value;
    if (rawAttrCookie) {
      try {
        cookieAttr = JSON.parse(decodeURIComponent(rawAttrCookie));
      } catch {
        cookieAttr = {};
      }
    }
    let headerSubmitPath = "";
    const reqReferer = request.headers.get("referer") || "";
    if (reqReferer) {
      try {
        headerSubmitPath = new URL(reqReferer).pathname;
      } catch {
        headerSubmitPath = "";
      }
    }

    const formSource = get("_source").slice(0, 120);
    const source = (formSource && formSource !== "Direct" ? formSource : cookieAttr.source || formSource || "Direct").slice(0, 120);
    const landing = (get("_landing") || cookieAttr.landing || "").slice(0, 200);
    const referrer = (get("_referrer") || cookieAttr.ref || "").slice(0, 200);
    const firstVisit = (get("_first_visit") || cookieAttr.at || "").slice(0, 32);
    const submitPage = (get("_submit_page") || headerSubmitPath || "").slice(0, 200);

    // 必填校验
    if (!fullName || !email) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    // 处理附件(可选,一个或多个)
    const attachments: { filename: string; content: Buffer }[] = [];
    const files = form.getAll("attachment");
    for (const f of files) {
      if (f instanceof File && f.size > 0) {
        if (f.size > 10 * 1024 * 1024) {
          return NextResponse.json({ error: "Attachment too large (max 10MB)" }, { status: 400 });
        }
        const buf = Buffer.from(await f.arrayBuffer());
        attachments.push({ filename: f.name, content: buf });
      }
    }

    // 校验 SMTP 配置存在
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) {
      console.error("[contact] SMTP env vars missing");
      return NextResponse.json({ error: "Server not configured" }, { status: 500 });
    }

    const smtpTransport = getTransport();

    const inquiryTo = process.env.INQUIRY_TO_EMAIL || SMTP_USER;
    const subject = `New Inquiry · ${fullName} · ${source}${country ? " (" + country + ")" : ""} · Resin Figurine`;

    const landingDisplay = landing
      ? `${escapeHtml(landing)}${firstVisit ? ` <span style="color:#64748b">(${escapeHtml(firstVisit)})</span>` : ""}`
      : "—";
    const ipDisplay = country ? `${escapeHtml(country)} · ${escapeHtml(ip)}` : escapeHtml(ip);

    const tableHtml = `
      <table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;font-size:14px;width:100%;max-width:640px;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden">
        ${cell("Name", escapeHtml(fullName))}
        ${cell("Email", `<a href="mailto:${escapeHtml(email)}" style="color:#E65A1F">${escapeHtml(email)}</a>`)}
        ${cell("Phone / WhatsApp", escapeHtml(phone))}
        ${cell("Estimated quantity", escapeHtml(quantity))}
        ${cell("Message", escapeHtml(message).replace(/\n/g, "<br/>"))}
        ${cell("Source", `<strong>${escapeHtml(source)}</strong>`)}
        ${cell("First landing page", landingDisplay)}
        ${cell("Referrer / UTM", escapeHtml(referrer))}
        ${cell("Submit page", escapeHtml(submitPage))}
        ${cell("Language", escapeHtml(lang))}
        ${cell("Country / IP", ipDisplay)}
        ${cell("Attachments", attachments.length ? attachments.map((a) => escapeHtml(a.filename)).join("<br/>") : "—")}
      </table>
    `;

    // 1. 发给自己(henry@)
    await smtpTransport.sendMail({
      from: `"Resin Factory Website" <${SMTP_USER}>`,
      to: inquiryTo,
      replyTo: `${fullName} <${email}>`, // 直接「回复」就回到客户邮箱
      subject,
      html: `<div style="background:#f8fafc;padding:24px;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif"><h2 style="margin:0 0 16px;color:#0f172a;font-size:20px">New inquiry from resin-factory.com</h2>${tableHtml}<p style="margin-top:16px;font-size:12px;color:#64748b">Reply to this email and your message will go directly to ${escapeHtml(fullName)} (${escapeHtml(email)}).</p></div>`,
      attachments,
    });

    // 自动回执已禁用 — 避免客户填假邮箱时 bounce 反弹回 henry@ 收件箱
    // 网站前端会显示「Inquiry sent」提示,客户已经知道提交成功
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact] error", err);
    return NextResponse.json({ error: "Failed to send" }, { status: 500 });
  }
}
