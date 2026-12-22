import Link from "next/link";
import Image from "next/image";
import { ChevronDown, Menu } from "lucide-react";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/settings";
import { PRODUCT_PAGE_SLUGS, PRODUCT_UI_LABELS } from "@/lib/product-pages";
import LanguageSwitcher from "./LanguageSwitcher";
import EmailLink from "./EmailLink";
import WhatsAppLink from "./WhatsAppLink";

type Props = {
  dict: Dictionary["header"];
  productCategories: Dictionary["productCategories"]["categories"];
  lang: Locale;
};

/**
 * 常规 B2B Header(多语言版):
 *  - 白底 + 底部细线分隔
 *  - 左:文字品牌
 *  - 中:导航(Products 支持下拉直达 9 个独立产品落地页)
 *  - 右:语言切换器 + 橙色 CTA + 移动端折叠菜单
 */
export default function Header({ dict, productCategories, lang }: Props) {
  const ui = PRODUCT_UI_LABELS[lang];
  const NAV: { label: string; href: string; isProducts?: boolean }[] = [
    { label: dict.nav.home, href: `/${lang}` },
    { label: dict.nav.products, href: `/${lang}/products`, isProducts: true },
    { label: dict.nav.portfolio, href: `/${lang}/portfolio` },
    { label: dict.nav.about, href: `/${lang}/about` },
    { label: dict.nav.values, href: `/${lang}/values` },
    { label: dict.nav.blog, href: `/${lang}/blog` },
    { label: dict.nav.contact, href: `/${lang}/contact` },
  ];

  const productLinks = productCategories.map((cat, i) => ({
    title: cat.title,
    href: `/${lang}/products/${PRODUCT_PAGE_SLUGS[i]}`,
  }));

  return (
    <header className="w-full sticky top-0 z-50">
      {/* 顶部品牌条 + 联系信息条 */}
      <div className="bg-brand-dark text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-center gap-3">
          <p className="text-xs font-medium text-slate-300">{dict.factoryService}</p>
        </div>
        <div className="text-xs py-1.5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-center gap-4 sm:gap-6 flex-wrap">
            <EmailLink />
            <WhatsAppLink />
          </div>
        </div>
      </div>

      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4 px-4 sm:px-6 py-3 sm:py-4">
          <Link href={`/${lang}`} aria-label={dict.homeAria} className="flex items-center gap-2 shrink-0">
            <Image src="/resin-factory-logo.png" alt="Resin Factory Logo" width={32} height={32} className="rounded-md" />
            <span className="font-bold text-base sm:text-xl text-brand-dark tracking-tight whitespace-nowrap">
              {dict.brand}
            </span>
          </Link>

          {/* Desktop Navigation with Products Dropdown */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-[15px] font-medium text-slate-700">
            {NAV.map((n) =>
              n.isProducts ? (
                <div key={n.href} className="relative group py-2 -my-2">
                  <Link
                    href={n.href}
                    className="inline-flex items-center gap-1 hover:text-brand-orange transition-colors whitespace-nowrap"
                  >
                    <span>{n.label}</span>
                    <ChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180" />
                  </Link>
                  <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-all duration-150 absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[520px] z-50">
                    <div className="bg-white rounded-xl shadow-xl border border-slate-200 p-4">
                      <div className="pb-2.5 mb-2.5 border-b border-slate-100 flex items-center justify-between">
                        <Link
                          href={n.href}
                          className="text-sm font-bold text-brand-orange hover:underline"
                        >
                          {ui.viewAllProducts} →
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {productLinks.map((pl) => (
                          <Link
                            key={pl.href}
                            href={pl.href}
                            className="px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-orange transition-colors"
                          >
                            {pl.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <Link key={n.href} href={n.href} className="hover:text-brand-orange transition-colors whitespace-nowrap">
                  {n.label}
                </Link>
              )
            )}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <LanguageSwitcher current={lang} label={dict.language} />
            <Link
              href={`/${lang}/contact`}
              className="bg-brand-orange hover:bg-brand-orangeDark transition text-white font-semibold text-xs sm:text-sm px-3 sm:px-5 py-2 sm:py-2.5 rounded-full shadow-sm whitespace-nowrap"
            >
              {dict.cta}
            </Link>

            {/* Mobile Menu */}
            <details className="lg:hidden relative">
              <summary className="list-none cursor-pointer p-2 rounded-lg border border-slate-200 text-slate-700 hover:text-brand-orange">
                <Menu className="w-5 h-5" />
              </summary>
              <div className="absolute right-0 top-full mt-2 w-72 max-h-[80vh] overflow-y-auto bg-white rounded-xl shadow-xl border border-slate-200 p-4 z-50">
                <div className="flex flex-col gap-1">
                  {NAV.map((n) => (
                    <div key={n.href}>
                      <Link
                        href={n.href}
                        className="block px-3 py-2 rounded-lg text-sm font-semibold text-brand-dark hover:bg-slate-50 hover:text-brand-orange"
                      >
                        {n.label}
                      </Link>
                      {n.isProducts && (
                        <div className="pl-4 border-l-2 border-slate-100 ml-3 my-1 flex flex-col gap-0.5">
                          {productLinks.map((pl) => (
                            <Link
                              key={pl.href}
                              href={pl.href}
                              className="block px-2.5 py-1.5 rounded text-xs text-slate-600 hover:text-brand-orange hover:bg-slate-50"
                            >
                              {pl.title}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </details>
          </div>
        </div>
      </div>
    </header>
  );
}
