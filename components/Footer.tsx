import Link from "next/link";
import Image from "next/image";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/settings";

type Props = {
  dict: Dictionary["footer"];
  navDict: Dictionary["header"]["nav"];
  lang: Locale;
};

/**
 * 常规 B2B 深色 Footer(多语言版):
 *  - 链接前缀都加 /[lang]
 *  - 文本全部从字典读
 */
export default function Footer({ dict, navDict, lang }: Props) {
  const linksNav: { label: string; href: string }[] = [
    { label: navDict.products, href: `/${lang}/products` },
    { label: navDict.portfolio, href: `/${lang}/portfolio` },
    { label: navDict.about, href: `/${lang}/about` },
    { label: navDict.values, href: `/${lang}/values` },
    { label: navDict.blog, href: `/${lang}/blog` },
    { label: navDict.contact, href: `/${lang}/contact` },
  ];

  const prefixed = (href: string) => `/${lang}${href}`;

  return (
    <footer className="bg-brand-dark text-slate-300">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 pt-10 md:pt-16 pb-8 md:pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
          {/* 第 1 列:品牌 + 联系方式(移动端跨 2 列) */}
          <div className="col-span-2 md:col-span-1">
            <Link href={`/${lang}`} className="flex items-center gap-2 mb-5">
              <Image src="/resin-factory-logo.png" alt="Resin Factory Logo" width={32} height={32} className="rounded-md" />
              <span className="font-bold text-xl text-white tracking-tight">
                Resin Factory
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400 mb-5">
              {dict.tagline}
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              <span className="font-semibold text-white">Shenzhen Heli Toys Co., Ltd.</span>
              <br />
              Room 318, Building 618, Bagua Ling Industrial Zone,
              <br />
              Futian District, Shenzhen, China
              <br />
              <a href="mailto:henry@resin-factory.com" className="hover:text-brand-orange transition">henry@resin-factory.com</a>
              <br />
              <a href="tel:+8613682692148" className="hover:text-brand-orange transition">+86 136 8269 2148</a>
            </p>
          </div>

          {/* 第 2 列:Quick Links */}
          <div>
            <h4 className="font-semibold text-white tracking-wide mb-4">{dict.quickLinks}</h4>
            <ul className="space-y-2.5 text-sm">
              {linksNav.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="hover:text-brand-orange transition">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 第 3 列:Services */}
          <div>
            <h4 className="font-semibold text-white tracking-wide mb-4">{dict.services}</h4>
            <ul className="space-y-2.5 text-sm">
              {dict.linksServices.map((l) => (
                <li key={l.label} className="text-slate-300">{l.label}</li>
              ))}
            </ul>
          </div>

          {/* 第 4 列:More */}
          <div>
            <h4 className="font-semibold text-white tracking-wide mb-4">{dict.more}</h4>
            <ul className="space-y-2.5 text-sm">
              {dict.linksMore.map((l) => (
                <li key={l.label}>
                  <Link href={prefixed(l.href)} className="hover:text-brand-orange transition">{l.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/en/resources/custom-resin-manufacturers-compared" className="hover:text-brand-orange transition">
                  Manufacturers Compared (2027)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* 底部 CTA 条 */}
        <div className="mt-8 md:mt-12 pt-6 md:pt-8 border-t border-slate-700 flex items-center justify-center text-center">
          <Link
            href={`/${lang}/contact`}
            className="bg-brand-orange hover:bg-brand-orangeDark transition text-white font-semibold text-sm px-6 py-2.5 rounded-full shadow-sm"
          >
            {dict.ctaButton}
          </Link>
        </div>
      </div>

      <div className="bg-slate-950 py-3 px-5 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-2 text-center">
          <p className="text-slate-500 text-xs">
            © {new Date().getFullYear()} Shenzhen Heli Toys Co., Ltd. {dict.rights}
          </p>
          <div className="flex items-center gap-3">
            <a href="https://www.linkedin.com/in/resin-factory-founder" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="inline-block">
              <Image src="/pics/LinedInLogo.png" alt="LinkedIn" width={20} height={20} sizes="35px" className="inline-block" />
            </a>
            <a href="https://www.youtube.com/@resinfactorychina" target="_blank" rel="noopener noreferrer" aria-label="Resin Factory on YouTube" className="inline-flex items-center">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-5 h-5 text-slate-400 hover:text-brand-orange transition">
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
