import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CheckCircle2, ArrowRight, ShieldCheck, Layers, Ruler, Clock, Package } from "lucide-react";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, locales, localeMeta, type Locale } from "@/i18n/settings";
import {
  PRODUCT_PAGES,
  PRODUCT_UI_LABELS,
  getProductPageBySlug,
} from "@/lib/product-pages";
import { BreadcrumbJsonLd, FaqJsonLd } from "@/lib/jsonld";
import PricingGuide from "@/components/PricingGuide";

export const revalidate = 3600;
const SITE_URL = "https://resin-factory.com";

type Props = { params: { lang: string; slug: string } };

export async function generateStaticParams() {
  const params: { lang: string; slug: string }[] = [];
  for (const lang of locales) {
    for (const p of PRODUCT_PAGES) {
      params.push({ lang, slug: p.slug });
    }
  }
  return params;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!isLocale(params.lang)) return {};
  const lang = params.lang as Locale;
  const page = getProductPageBySlug(params.slug);
  if (!page) return { title: "Product not found" };

  const dict = await getDictionary(lang);
  const title = page.seoTitle[lang];
  const description = page.seoDesc[lang];
  const path = `/products/${page.slug}`;
  const url = `${SITE_URL}/${lang}${path}`;

  const languages: Record<string, string> = {};
  for (const l of locales) {
    languages[localeMeta[l].htmlLang] = `${SITE_URL}/${l}${path}`;
  }
  languages["x-default"] = `${SITE_URL}/en${path}`;

  return {
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      locale: localeMeta[lang].ogLocale,
      url,
      siteName: dict.meta.siteName,
      title,
      description,
      images: [{ url: page.image, width: 1200, height: 1200, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [page.image],
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const page = getProductPageBySlug(params.slug);
  if (!page) notFound();

  const dict = await getDictionary(lang);
  const ui = PRODUCT_UI_LABELS[lang];
  const cat = dict.productCategories.categories[page.categoryIndex];
  const highlights = page.highlights[lang];
  const useCases = page.useCases[lang];
  const faqs = page.faqs[lang];
  const geoInsights = lang === "en" && page.geoInsights ? page.geoInsights : [];
  const allFaqSchemaItems = [...faqs, ...geoInsights];
  const siblings = PRODUCT_PAGES.filter((p) => p.slug !== page.slug).slice(0, 4);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: cat.title,
    description: page.seoDesc[lang],
    image: `${SITE_URL}${page.image}`,
    brand: { "@type": "Brand", name: dict.meta.siteName },
    manufacturer: { "@id": `${SITE_URL}/#organization` },
    material: page.material,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: "3",
      highPrice: "500",
      offerCount: 1,
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/${lang}/contact`,
    },
  };

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: ui.breadcrumbHome, url: `/${lang}` },
          { name: ui.breadcrumbProducts, url: `/${lang}/products` },
          { name: cat.title, url: `/${lang}/products/${page.slug}` },
        ]}
      />
      <FaqJsonLd items={allFaqSchemaItems} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      {/* Hero */}
      <section className="bg-slate-50 border-b border-slate-200 py-10 md:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <nav className="text-xs sm:text-sm text-slate-500 mb-6 flex flex-wrap items-center gap-2">
            <Link href={`/${lang}`} className="hover:text-brand-orange transition">
              {ui.breadcrumbHome}
            </Link>
            <span>/</span>
            <Link href={`/${lang}/products`} className="hover:text-brand-orange transition">
              {ui.breadcrumbProducts}
            </Link>
            <span>/</span>
            <span className="text-slate-800 font-medium">{cat.title}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-[0.2em] text-brand-orange font-bold mb-3">
                {dict.productCategories.kicker}
              </p>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-brand-dark tracking-tight mb-4">
                {cat.title}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-6">
                {page.seoDesc[lang]}
              </p>

              <div className="flex flex-wrap gap-3 mb-6">
                <Link
                  href={`/${lang}/contact`}
                  className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orangeDark text-white font-semibold px-6 py-3 rounded-full transition text-sm sm:text-base shadow-sm"
                >
                  <span>{ui.ctaButton}</span>
                  <ArrowRight size={16} />
                </Link>
                <Link
                  href={`/${lang}/products`}
                  className="inline-flex items-center gap-2 bg-white hover:bg-slate-100 text-brand-dark border border-slate-300 font-semibold px-5 py-3 rounded-full transition text-sm sm:text-base"
                >
                  {ui.viewAllProducts}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-md border border-slate-200 bg-white">
                <Image
                  src={page.image}
                  alt={cat.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
              {page.secondImage && (
                <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-md border border-slate-200 bg-white">
                  <Image
                    src={page.secondImage}
                    alt={`${cat.title} — scene 2`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Specs */}
      <section className="bg-white py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-6">
            {ui.specsTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: Package, label: ui.moqLabel, val: page.moq },
              { icon: Ruler, label: ui.sizeLabel, val: page.sizeRange },
              { icon: Layers, label: ui.materialLabel, val: page.material },
              { icon: Clock, label: ui.sampleLabel, val: page.sampleLeadTime },
              { icon: Clock, label: ui.productionLabel, val: page.productionLeadTime },
              { icon: ShieldCheck, label: ui.certLabel, val: page.certifications },
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex items-start gap-3"
              >
                <item.icon className="w-5 h-5 text-brand-orange flex-shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1">
                    {item.label}
                  </div>
                  <div className="text-sm sm:text-base font-bold text-brand-dark">
                    {item.val}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GEO 问句式金句直答带（英文页高频工程/采购硬数字直答，同步进入 FAQPage JSON-LD） */}
      {geoInsights.length > 0 && (
        <section className="bg-slate-50 py-10 md:py-12 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-5 sm:px-6">
            <p className="text-xs uppercase tracking-[0.2em] text-brand-orange font-bold mb-2">
              Factory Engineering Notes
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-6">
              Key Production Questions Buyers Ask Before Sampling
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {geoInsights.map((card, i) => {
                const guideLinks = [
                  { href: `/${lang}/blog/polyurethane-vs-polystone`, label: "Full material guide →" },
                  { href: `/${lang}/blog/sample-development-process`, label: "Full sampling process →" },
                  { href: `/${lang}/blog/how-to-prevent-bubbles-in-resin-figurines`, label: "Casting & QC notes →" },
                ];
                const guide = guideLinks[i % guideLinks.length];
                return (
                  <div
                    key={i}
                    className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <h3 className="text-base font-bold text-brand-dark mb-2.5 leading-snug">
                        {card.q}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{card.a}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                      <Link href={guide.href} className="text-slate-600 hover:text-brand-orange transition">
                        {guide.label}
                      </Link>
                      <Link href={`/${lang}/contact`} className="text-brand-orange hover:underline">
                        Ask engineer
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Polyresin 专属工程选材对比表（位于页面前 30% 黄金引用区，纯静态 HTML 表格供 Google + AI 抽取） */}
      {lang === "en" && page.slug === "custom-polyresin-figurines" && (
        <section className="bg-white py-10 md:py-12 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-5 sm:px-6">
            <p className="text-xs uppercase tracking-[0.2em] text-brand-orange font-bold mb-2">
              Material Engineering Benchmark · 2027
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-3">
              Polyresin vs. Polyurethane (PU) Resin vs. Polystone: How to Choose
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-3xl mb-6 leading-relaxed">
              Every resin system is poured in-house at our Shenzhen workshop (MOQ 100 per design). Use this factory
              engineering table to match your figurine geometry, target unit cost, and display environment before tooling.
            </p>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-brand-dark text-white">
                    <th className="py-3 px-4 font-semibold">Spec / Criterion</th>
                    <th className="py-3 px-4 font-semibold">Polyresin (Stone-Filled)</th>
                    <th className="py-3 px-4 font-semibold">Polystone (High-Stone)</th>
                    <th className="py-3 px-4 font-semibold">Pure PU Resin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  <tr className="bg-white">
                    <td className="py-3 px-4 font-semibold text-brand-dark">Composition</td>
                    <td className="py-3 px-4">Unsaturated polyester resin + calcium carbonate / stone powder</td>
                    <td className="py-3 px-4">Higher stone-powder filler ratio for heavy cold-cast weight</td>
                    <td className="py-3 px-4">Unfilled two-part polyurethane resin (vacuum degassed)</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-brand-dark">Unit Cost Tier (at MOQ 100–500)</td>
                    <td className="py-3 px-4 font-medium text-emerald-700">Most economical (lowest raw material cost)</td>
                    <td className="py-3 px-4">Mid-range (heavier freight &amp; foam shell)</td>
                    <td className="py-3 px-4">Higher per gram (precision resin)</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="py-3 px-4 font-semibold text-brand-dark">Fine Detail &amp; Thin Parts</td>
                    <td className="py-3 px-4">Good for solid silhouettes, textures &amp; carved patterns</td>
                    <td className="py-3 px-4">Sharp carved folds; brittle on thin overhangs</td>
                    <td className="py-3 px-4 font-medium text-brand-dark">Highest — best for thin anime hair, fingers &amp; weapons</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-brand-dark">Weight &amp; Hand Feel</td>
                    <td className="py-3 px-4">Solid, ceramic/stone-like heft</td>
                    <td className="py-3 px-4">Heaviest collector-grade stone density</td>
                    <td className="py-3 px-4">Lighter, tough, impact-tolerant</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="py-3 px-4 font-semibold text-brand-dark">Outdoor Weathering</td>
                    <td className="py-3 px-4 font-medium text-emerald-700">Suitable with exterior paint + UV topcoat</td>
                    <td className="py-3 px-4">Indoor display recommended (or sealed outdoor)</td>
                    <td className="py-3 px-4">Indoor collectible &amp; retail shelf display</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-brand-dark">Best OEM Applications</td>
                    <td className="py-3 px-4">Home decor figurines, garden statues, holiday gifts, souvenirs</td>
                    <td className="py-3 px-4">1/4–1/6 collector statues, museum &amp; architectural replicas</td>
                    <td className="py-3 px-4">Anime IP figures, designer art toys, blind boxes, keychains</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Real Case Gallery (multi-scene lines only) */}
      {page.caseImages && page.caseImages.length > 0 && (
        <section className="bg-white py-10 md:py-14 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-5 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-3 text-center">
              {ui.casesTitle}
            </h2>
            <p className="text-center text-slate-600 text-sm sm:text-base max-w-3xl mx-auto mb-8">
              {ui.casesSubtitle}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {page.caseImages.map((c, i) => (
                <figure
                  key={i}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col"
                >
                  <div className="relative w-full aspect-[4/3]">
                    <Image
                      src={c.src}
                      alt={c.caption[lang]}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="p-4 sm:p-5 text-sm sm:text-base text-slate-700 leading-relaxed">
                    <span className="inline-block bg-brand-orange/10 text-brand-orange text-xs font-bold px-2.5 py-1 rounded-full mb-2">
                      {ui.caseBadge}
                    </span>
                    <br />
                    {c.caption[lang]}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Highlights & Use Cases */}
      <section className="bg-slate-50 py-10 md:py-14 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl border border-slate-200 p-6 md:p-8">
            <h2 className="text-xl sm:text-2xl font-bold text-brand-dark mb-5">
              {ui.highlightsTitle}
            </h2>
            <ul className="space-y-3">
              {highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-700 text-sm sm:text-base">
                  <CheckCircle2 className="w-5 h-5 text-brand-orange flex-shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            {lang === "en" && page.slug === "custom-resin-statues" && (
              <p className="mt-5 pt-4 border-t border-slate-100 text-sm text-slate-600 leading-relaxed">
                Sourcing stone-filled retail decor or garden figures instead of pure PU? Visit our dedicated{" "}
                <Link
                  href="/en/products/custom-polyresin-figurines"
                  className="font-semibold text-brand-dark underline decoration-brand-orange/70 underline-offset-4 hover:text-brand-orange transition"
                >
                  polyresin statue manufacturers
                </Link>{" "}
                line (MOQ 100, UV outdoor coating available).
              </p>
            )}
            {lang === "en" && page.slug === "home-decor-figurines" && (
              <p className="mt-5 pt-4 border-t border-slate-100 text-sm text-slate-600 leading-relaxed">
                For heavy stone-powder retail decor, holiday giftware, and garden ornaments, see our dedicated{" "}
                <Link
                  href="/en/products/custom-polyresin-figurines"
                  className="font-semibold text-brand-dark underline decoration-brand-orange/70 underline-offset-4 hover:text-brand-orange transition"
                >
                  custom polyresin figurines
                </Link>{" "}
                production line.
              </p>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 md:p-8">
            <h2 className="text-xl sm:text-2xl font-bold text-brand-dark mb-5">
              {ui.useCasesTitle}
            </h2>
            <ul className="space-y-3">
              {useCases.map((u, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-700 text-sm sm:text-base">
                  <span className="w-6 h-6 rounded-full bg-brand-orange/10 text-brand-orange font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{u}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>



      {/* Transparent Pricing Guide */}
      <PricingGuide dict={dict.pricingGuide} lang={lang} />

      {/* Mid-page conversion strip */}
      <section className="bg-brand-orange py-10 md:py-12">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            {ui.midCtaTitle}
          </h2>
          <p className="text-orange-50 text-sm sm:text-base mb-6 max-w-2xl mx-auto">
            {ui.midCtaSubtitle}
          </p>
          <Link
            href={`/${lang}/contact`}
            className="inline-block bg-white text-brand-orange font-bold px-8 py-3.5 rounded-full transition hover:bg-orange-50 text-sm sm:text-base"
          >
            {ui.ctaButton}
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-slate-50 py-10 md:py-14 border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-5 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-6 text-center">
            {ui.faqTitle}
          </h2>
          <div className="space-y-4">
            {faqs.map((f, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-base sm:text-lg font-bold text-brand-dark mb-2">{f.q}</h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related Product Lines */}
      <section className="bg-white py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <h2 className="text-xl sm:text-2xl font-bold text-brand-dark mb-6">
            {ui.viewAllProducts}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {siblings.map((s) => {
              const sCat = dict.productCategories.categories[s.categoryIndex];
              return (
                <Link
                  key={s.slug}
                  href={`/${lang}/products/${s.slug}`}
                  className="group bg-slate-50 rounded-xl overflow-hidden border border-slate-200 hover:border-brand-orange hover:shadow-md transition"
                >
                  <div className="relative w-full aspect-square">
                    <Image
                      src={s.image}
                      alt={sCat.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-brand-dark text-sm sm:text-base mb-1 group-hover:text-brand-orange transition">
                      {sCat.title}
                    </h3>
                    <span className="text-xs font-semibold text-brand-orange">{ui.cardCta}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-brand-dark text-white py-12 md:py-16">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">{ui.ctaTitle}</h2>
          <p className="text-slate-300 mb-8 max-w-2xl mx-auto text-base sm:text-lg">
            {ui.ctaSubtitle}
          </p>
          <Link
            href={`/${lang}/contact`}
            className="inline-block bg-brand-orange hover:bg-brand-orange/90 text-white font-semibold px-7 py-3 rounded-full transition text-sm sm:text-base"
          >
            {ui.ctaButton}
          </Link>
        </div>
      </section>
    </>
  );
}
