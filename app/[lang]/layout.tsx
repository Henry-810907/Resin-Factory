import type { Metadata } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DirUpdater from "@/components/DirUpdater";
import SourceTracker from "@/components/SourceTracker";
import { getDictionary } from "@/i18n/get-dictionary";
import { locales, isLocale, localeMeta, type Locale } from "@/i18n/settings";

const SITE_URL = "https://resin-factory.com";
const LEGAL_NAME = "Shenzhen Heli Toys Co., Ltd.";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

type LayoutProps = {
  children: React.ReactNode;
  params: { lang: string };
};

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  if (!isLocale(params.lang)) return {};
  const lang = params.lang;
  const dict = await getDictionary(lang);
  const title = `${dict.meta.siteName}-${dict.meta.tagline}`;
  const desc = dict.meta.defaultDescription;

  // 给所有语言生成 hreflang alternates
  const languages: Record<string, string> = {};
  for (const l of locales) {
    languages[localeMeta[l].htmlLang] = `${SITE_URL}/${l}`;
  }
  languages["x-default"] = `${SITE_URL}/en`;

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: "%s" },
    description: desc,
    alternates: { canonical: `/${lang}`, languages },
    openGraph: {
      type: "website",
      locale: localeMeta[lang].ogLocale,
      alternateLocale: locales.filter((l) => l !== lang).map((l) => localeMeta[l].ogLocale),
      url: `${SITE_URL}/${lang}`,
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
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    formatDetection: { email: false, address: false, telephone: false },
    icons: {
      icon: [
        { url: "/icon.png", type: "image/png", sizes: "32x32" },
      ],
      shortcut: "/icon.png",
      apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
    },
    other: { google: "notranslate" },
  };
}

export default async function LangLayout({ children, params }: LayoutProps) {
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang as Locale;
  const dict = await getDictionary(lang);
  const meta = localeMeta[lang];

  // JSON-LD Organization + WebSite + 多语言版本
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "LocalBusiness"],
        additionalType: "https://schema.org/ManufacturingBusiness",
        "@id": `${SITE_URL}/#organization`,
        name: LEGAL_NAME,
        alternateName: dict.meta.siteName,
        url: SITE_URL,
        logo: `${SITE_URL}/apple-touch-icon.png`,
        image: `${SITE_URL}/og-image.jpg`,
        email: "henry@resin-factory.com",
        telephone: "+86-136-8269-2148",
        foundingDate: "2013",
        numberOfEmployees: { "@type": "QuantitativeValue", value: 50 },
        address: {
          "@type": "PostalAddress",
          streetAddress: "Room 318, Building 618, Bagua Ling Industrial Zone, Bagua 1st Road",
          addressLocality: "Futian District, Shenzhen",
          addressRegion: "Guangdong",
          addressCountry: "CN",
        },
        areaServed: "Worldwide",
        description: dict.meta.defaultDescription,
        sameAs: ["https://www.youtube.com/@resinfactorychina"],
        knowsAbout: [
          "Custom resin figurine manufacturing",
          "Polyresin figurine manufacturing",
          "Custom resin statue manufacturing",
          "Polystone sculpture OEM",
          "3D sculpting",
          "Silicone mold making",
          "Polyurethane resin casting",
          "Hand-painted collectibles",
          "Designer toys",
          "Blind box production",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/${lang}`,
        name: dict.meta.siteName,
        description: dict.meta.defaultDescription,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: meta.htmlLang,
      },
    ],
  };

  return (
    <>
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-F1GK4RNN3F"
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', 'G-F1GK4RNN3F');
        `}
      </Script>
      <DirUpdater lang={lang} />
      <SourceTracker />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      <Header dict={dict.header} productCategories={dict.productCategories.categories} lang={lang} />
      <main id="main">{children}</main>
      <Footer dict={dict.footer} navDict={dict.header.nav} lang={lang} />
    </>
  );
}
