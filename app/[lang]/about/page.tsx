import type { Metadata } from "next";
import { buildHreflangAlternates } from "@/lib/hreflang";
import Link from "next/link";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import YouTubePlayer from "@/components/YouTubePlayer";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale, localeMeta, locales } from "@/i18n/settings";
import { notFound } from "next/navigation";
import { BreadcrumbJsonLd } from "@/lib/jsonld";

// ISR: 每 24 小时重新验证
export const revalidate = 86400;

const SITE_URL = "https://resin-factory.com";

type Props = { params: { lang: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!isLocale(params.lang)) return {};
  const lang = params.lang as Locale;
  const dict = await getDictionary(lang);
  const title = dict.meta.about.title;
  const desc = dict.meta.about.description;
  const url = `${SITE_URL}/${lang}/about`;

  return {
    title,
    description: desc,
    alternates: buildHreflangAlternates(lang, "/about"),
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

export default async function AboutPage({ params }: Props) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const dict = await getDictionary(lang);
  const a = dict.about;

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: dict.header.nav.home ?? "Home", url: `/${lang}` },
          { name: dict.header.nav.about, url: `/${lang}/about` },
        ]}
      />
      <PageHero title={a.heroTitle} subtitle={a.heroSubtitle} image="/pictures/jpg/resin-factory-founder.jpg" imageAlt="Our Factory Exterior" priority={true} />

      <section className="bg-white py-10 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-14 items-center">
          <div className="relative w-full aspect-[4/3] min-h-[220px] md:min-h-[340px] rounded-lg overflow-hidden shadow-md">
            <Image src="/1200-900-1.jpg" alt={a.storyTitle} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover object-center" priority={true} />
          </div>
          <div className="space-y-3 sm:space-y-5 text-slate-700">
            <p className="text-xs uppercase tracking-[0.2em] text-brand-orange font-bold">{a.storyKicker}</p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brand-dark leading-tight tracking-tight">{a.storyTitle}</h2>
            <p className="text-base sm:text-lg leading-relaxed">{a.storyP1}</p>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600">{a.storyP2}</p>
          </div>
        </div>
      </section>

      <section className="bg-brand-bgAlt py-8 md:py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-8 text-center">
          {a.stats.map((s) => (
            <div key={s.label}>
              <p className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-brand-orange mb-1 sm:mb-2">{s.num}</p>
              <p className="text-slate-600 uppercase tracking-wider text-xs sm:text-sm font-medium leading-tight">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-10 md:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 text-center mb-6 md:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brand-dark tracking-tight">{a.factoryTitle}</h2>
          <p className="text-slate-500 mt-2 sm:mt-3 max-w-2xl mx-auto text-sm sm:text-base md:text-lg">{a.factorySubtitle}</p>
        </div>
        <div className="max-w-7xl mx-auto px-5 sm:px-6 grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          <div className="relative w-full aspect-[4/3] md:aspect-[4/5] rounded-lg overflow-hidden">
            <Image src="/pictures/jpg/IMG_2629.jpg" alt={a.factoryTitle} fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover object-center" />
          </div>
          <div className="relative w-full aspect-[4/3] md:aspect-[3/2] md:col-span-2 rounded-lg overflow-hidden">
            <Image src="/pictures/jpg/IMG_2576.jpg" alt={a.factoryTitle} fill sizes="(max-width: 768px) 100vw, 66vw" className="object-cover object-center" />
          </div>
          <div className="relative w-full aspect-[4/3] md:aspect-[3/2] md:col-span-2 rounded-lg overflow-hidden">
            <Image src="/pictures/jpg/IMG_2645.jpg" alt={a.factoryTitle} fill sizes="(max-width: 768px) 100vw, 66vw" className="object-cover object-center" />
          </div>
          <div className="relative w-full aspect-[4/3] md:aspect-[4/5] rounded-lg overflow-hidden">
            <Image src="/pictures/jpg/IMG_2655.jpg" alt={a.factoryTitle} fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover object-center" />
          </div>
        </div>
      </section>

      <section className="bg-brand-bgAlt py-10 md:py-20 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brand-dark text-center mb-2 sm:mb-3 tracking-tight">{a.teamTitle}</h2>
          <p className="text-slate-600 text-center max-w-2xl mx-auto mb-6 sm:mb-10 text-sm sm:text-base">{a.teamSubtitle}</p>
          {/* 团队岗位卡(无虚拟头像;岗位 + 人数,真实可信) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {a.team.map((m) => (
              <div key={m.role} className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 text-center hover:shadow-md transition">
                <p className="text-3xl sm:text-4xl font-extrabold text-brand-orange mb-1 sm:mb-2">{m.count}</p>
                <p className="font-bold text-brand-dark text-sm sm:text-base">{m.role}</p>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-snug">{m.note}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 bg-white rounded-xl border border-slate-200 p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-base font-bold text-brand-dark mb-2">Three In-House Resin Systems</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                We pour polyurethane (PU) resin for crisp fine-detail character figures, operate as a dedicated{" "}
                <Link
                  href={`/${lang}/products/custom-polyresin-figurines`}
                  className="font-semibold text-brand-dark underline decoration-brand-orange/70 underline-offset-2 hover:text-brand-orange transition"
                >
                  polyresin manufacturer
                </Link>{" "}
                for stone-filled home decor and outdoor garden statues, and cast high-density polystone for heavy
                collector pieces — all vacuum-degassed under one roof in Shenzhen.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-brand-dark mb-2">IP Security &amp; Mold Ownership</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                As a direct{" "}
                <Link
                  href={`/${lang}`}
                  className="font-semibold text-brand-dark underline decoration-brand-orange/70 underline-offset-2 hover:text-brand-orange transition"
                >
                  resin figurine manufacturer
                </Link>
                , every OEM project is protected by a bilingual English–Chinese NNN (Non-Use, Non-Disclosure,
                Non-Circumvention) agreement. Custom 3D sculpts and production molds belong 100% to the client and are
                archived exclusively for your reorders or destroyed upon request.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-brand-dark mb-2">Lab Testing &amp; Safe Export</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Materials and hand-painted finishes pass CE, EN71-1/2/3, ASTM F963, and REACH standards via SGS or
                Intertek. Every export order is packed in custom-fitted EPS/EPE foam shells inside drop-tested double-wall
                cartons for worldwide air or sea DDP delivery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {lang === "en" && (
        <section className="bg-white py-10 md:py-16 border-t border-slate-200">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "VideoObject",
                name: "Inside a Custom Resin Figurine Factory in China | Casting, Spraying & Hand Painting (MOQ 100)",
                description:
                  "A 50-second walk-through of our Shenzhen resin figurine factory: casting and trimming, spray booth color matching, and hand painting.",
                thumbnailUrl: ["https://i.ytimg.com/vi/zP8YFd1b9K8/maxresdefault.jpg"],
                uploadDate: "2027-01-02",
                duration: "PT50S",
                embedUrl: "https://www.youtube.com/embed/zP8YFd1b9K8",
                contentUrl: "https://youtu.be/zP8YFd1b9K8",
                publisher: {
                  "@type": "Organization",
                  name: "Shenzhen Heli Toys Co., Ltd.",
                  url: SITE_URL,
                },
                inLanguage: "en",
              }),
            }}
          />
          <div className="max-w-5xl mx-auto px-5 sm:px-6">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brand-dark text-center tracking-tight">
              Inside our resin figurine factory
            </h2>
            <p className="text-slate-600 text-center max-w-3xl mx-auto mt-3 mb-6 sm:mb-8 text-sm sm:text-base">
              Watch 50 seconds inside our{" "}
              <Link
                href={`/${lang}`}
                className="font-semibold text-brand-dark underline decoration-brand-orange/70 underline-offset-2 hover:text-brand-orange transition"
              >
                resin factory
              </Link>{" "}
              in Shenzhen — casting and trimming, spray booth color matching, and hand painting on every custom resin
              figurine (MOQ 100).
            </p>
            <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-200 shadow-sm">
              <YouTubePlayer
                videoId="zP8YFd1b9K8"
                title="Inside a Custom Resin Figurine Factory in China | Casting, Spraying & Hand Painting (MOQ 100)"
              />
            </div>
          </div>
        </section>
      )}

      <section className="py-10 md:py-14 text-center bg-white">
        <Link href={`/${lang}/contact`} className="inline-block bg-brand-orange hover:bg-brand-orangeDark transition text-white font-semibold text-base px-8 py-3.5 rounded-md shadow-md">{a.ctaButton}</Link>
      </section>
    </>
  );
}
