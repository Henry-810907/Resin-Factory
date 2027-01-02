import type { Metadata } from "next";
import { buildHreflangAlternates } from "@/lib/hreflang";
import Link from "next/link";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale, localeMeta } from "@/i18n/settings";
import { notFound } from "next/navigation";
import { BreadcrumbJsonLd, FaqJsonLd } from "@/lib/jsonld";
import ProductsGrid from "@/components/ProductsGrid";
import ProductGuideFaq from "@/components/ProductGuideFaq";
import BlogShowcase from "@/components/BlogShowcase";
import { PRODUCT_PAGE_SLUGS, PRODUCT_UI_LABELS } from "@/lib/product-pages";
export const revalidate = 1800;

const SITE_URL = "https://resin-factory.com";

type Props = { params: { lang: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!isLocale(params.lang)) return {};
  const lang = params.lang as Locale;
  const dict = await getDictionary(lang);
  const title = dict.productGuide.meta.title;
  const desc = dict.productGuide.meta.description;
  const url = `${SITE_URL}/${lang}/products`;

  return {
    title,
    description: desc,
    alternates: buildHreflangAlternates(lang, "/products"),
    openGraph: {
      type: "website",
      locale: localeMeta[lang].ogLocale,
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

export default async function ProductsPage({ params }: Props) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const dict = await getDictionary(lang);
  const pg = dict.productGuide;
  const homeName = dict.header.nav.home ?? "Home";
  const productsName = dict.header.nav.products;

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: homeName, url: `/${lang}` },
          { name: productsName, url: `/${lang}/products` },
        ]}
      />
      <FaqJsonLd items={pg.faq.items.map((i) => ({ q: i.q, a: i.a }))} />

      {/* Direct links to all 9 Dedicated Custom Resin Product Pages */}
      <section className="bg-slate-50 border-b border-slate-200 py-5">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <p className="text-xs uppercase tracking-[0.18em] text-brand-orange font-bold mb-3">
            {PRODUCT_UI_LABELS[lang].viewAllProducts}
          </p>
          <div className="flex flex-wrap gap-2">
            {dict.productCategories.categories.map((cat, i) => (
              <Link
                key={PRODUCT_PAGE_SLUGS[i]}
                href={`/${lang}/products/${PRODUCT_PAGE_SLUGS[i]}`}
                className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs sm:text-sm font-medium text-brand-dark hover:border-brand-orange hover:text-brand-orange transition"
              >
                {cat.title}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid with Hero and Filter */}
      <ProductsGrid
        contactText={pg.hero.cta}
        contactHref={`/${lang}/contact`}
        filterLabels={pg.filter}
        heroTitle={pg.hero.title}
        heroSubtitle={pg.hero.subtitle}
        needAdvice={pg.needAdvice}
        noMatchText={pg.noMatchText}
        freeConsultation={pg.hero.cta}
        cardLabels={pg.cardLabels}
        translatedProducts={pg.products}
      />

      {/* Technical Boundary Statement */}
      <section className="bg-slate-50 py-12 md:py-16">
        <div className="max-w-4xl mx-auto px-5 sm:px-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 md:p-8">
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-4">
              {pg.technicalNote.title}
            </h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              {pg.technicalNote.paragraph1}
            </p>
            <p className="text-slate-700 leading-relaxed">
              {pg.technicalNote.paragraph2}
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <ProductGuideFaq
        title={pg.faq.title}
        items={pg.faq.items}
      />

      {/* Blog Showcase */}
      <BlogShowcase dict={dict.blogShowcase} blogDict={dict.blog} lang={lang} />

      {/* CTA Section */}
      <section className="bg-brand-dark text-white py-12 md:py-16">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
            {pg.cta.title}
          </h2>
          <p className="text-slate-300 mb-8 max-w-2xl mx-auto text-lg">
            {pg.cta.subtitle}
          </p>
          <Link
            href={`/${lang}/contact`}
            className="inline-block bg-brand-orange hover:bg-brand-orange/90 text-white font-semibold px-6 py-2.5 rounded-full transition text-sm"
          >
            {pg.cta.button}
          </Link>
        </div>
      </section>
    </>
  );
}
