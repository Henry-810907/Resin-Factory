import type { Metadata } from "next";
import { buildHreflangAlternates } from "@/lib/hreflang";
import Link from "next/link";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale, localeMeta, locales } from "@/i18n/settings";
import { notFound } from "next/navigation";
import { BreadcrumbJsonLd } from "@/lib/jsonld";

// ISR: 每 1 小时重新验证
export const revalidate = 3600;

const SITE_URL = "https://resin-factory.com";

const CASE_IMAGES = [
  "/pictures/jpg/custom-resin-figurines-collection.jpg",
  "/pictures/jpg/hand-painted-resin-toys-showcase.jpg",
  "/pictures/jpg/img_2729.jpg",
  "/pictures/jpg/img_2725.jpg",
  "/pictures/jpg/img_2747.jpg",
  "/pictures/jpg/img_2730.jpg",
  "/pictures/jpg/img_2722.jpg",
  "/pictures/jpg/img_2736.jpg",
  "/pictures/jpg/img_2723.jpg",
  "/pictures/jpg/img_2735.jpg",
  "/pictures/jpg/img_2740.jpg",
  "/pictures/jpg/img_2738.jpg",
];

type Props = { params: { lang: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!isLocale(params.lang)) return {};
  const lang = params.lang as Locale;
  const dict = await getDictionary(lang);
  const title = dict.meta.portfolio.title;
  const desc = dict.meta.portfolio.description;
  const url = `${SITE_URL}/${lang}/portfolio`;

  return {
    title,
    description: desc,
    alternates: buildHreflangAlternates(lang, "/portfolio"),
    openGraph: {
      type: "website",
      locale: localeMeta[lang].ogLocale,
      alternateLocale: locales.filter((l) => l !== lang).map((l) => localeMeta[l].ogLocale),
      url,
      siteName: dict.meta.siteName,
      title,
      description: desc,
      images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: ["/og-image.jpg"],
    },
  };
}

export default async function PortfolioPage({ params }: Props) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const dict = await getDictionary(lang);
  const p = dict.portfolio;
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: dict.header.nav.home ?? "Home", url: `/${lang}` },
          { name: dict.header.nav.portfolio, url: `/${lang}/portfolio` },
        ]}
      />
      <PageHero title={p.heroTitle} subtitle={p.heroSubtitle} image="/pictures/jpg/our-products1.jpg" priority={true} />

      {/* 类目标签(纯展示,非按钮)— 客户一眼看出我们做的是什么类目 */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 py-3 md:py-4 flex gap-2 sm:gap-3 overflow-x-auto scrollbar-hide">
          {p.filters.map((f, i) => (
            <span key={f} className={`shrink-0 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-full border ${i === 0 ? "bg-brand-dark text-white border-brand-dark" : "bg-white text-slate-700 border-slate-200"}`}>{f}</span>
          ))}
        </div>
      </section>

      <section className="py-8 md:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {p.cases.map((c, i) => (
              <div key={c.title} className="group rounded-lg overflow-hidden border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition bg-white flex flex-col h-full">
                <div className="relative w-full aspect-square">
                  <Image src={CASE_IMAGES[i] ?? CASE_IMAGES[0]} alt={c.title} fill sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw" className="object-cover object-center" />
                </div>
                <div className="px-3 py-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-brand-orange font-bold mb-0.5">{c.tag}</p>
                  <p className="text-sm font-semibold text-brand-dark leading-snug line-clamp-2">{c.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 工程交付与 NNN 保密说明（补足案例页 B2B 采购干货与字数深度） */}
      <section className="py-10 md:py-14 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="max-w-3xl mb-6">
            <p className="text-xs uppercase tracking-[0.2em] text-brand-orange font-bold mb-2">
              In-House Production Standards
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-2 tracking-tight">
              From 2D Concept to Bulk Export — How Every Portfolio Piece Is Built
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Every custom figurine, polystone statue, blind-box toy, and miniature diorama shown above is sculpted,
              molded, vacuum-cast, and hand-painted inside our own 1,200㎡ Shenzhen factory (MOQ 100 units per design),
              backed by dedicated{" "}
              <Link
                href={`/${lang}/products/custom-polyresin-figurines`}
                className="font-semibold text-brand-dark underline decoration-brand-orange/70 underline-offset-2 hover:text-brand-orange transition"
              >
                polyresin manufacturers
              </Link>{" "}
              and PU casting teams. Client-confidential IP projects are withheld under bilingual NNN agreements and only
              authorized samples appear in this public gallery.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              {
                t: "1. 3D Sculpt & Master Pattern",
                d: "Send 2D sketches, photos, or STL/ZTL files. Our sculptors build high-resolution 3D models and SLA master patterns for approval before molding (12–15 business days).",
              },
              {
                t: "2. 70–80 Cast Silicone Molds",
                d: "We cast polyurethane (PU), stone-filled polyresin, and polystone in vacuum chambers to eliminate air bubbles, retiring silicone molds after 70–80 pours to keep edges crisp.",
              },
              {
                t: "3. Golden Sample & Paint QC",
                d: "Pantone colors are pre-mixed in bulk and checked against one signed physical golden sample. Every figurine passes 100% visual inspection under AQL 2.5 standards.",
              },
              {
                t: "4. Drop-Tested Export Packing",
                d: "Each fragile statue sits in a custom-molded EPS/EPE foam cavity inside a 5-ply corner-guarded export carton for safe air or sea DDP delivery worldwide.",
              },
            ].map((item) => (
              <div key={item.t} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <h3 className="text-sm font-bold text-brand-dark mb-2">{item.t}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-bgAlt py-10 md:py-14">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brand-dark mb-4 sm:mb-5 tracking-tight">{p.ctaTitle}</h2>
          <Link href={`/${lang}/contact`} className="inline-block bg-brand-orange hover:bg-brand-orangeDark transition text-white font-semibold text-sm sm:text-base px-7 sm:px-8 py-3 sm:py-3.5 rounded-md shadow-sm">{p.ctaButton}</Link>
        </div>
      </section>
    </>
  );
}
