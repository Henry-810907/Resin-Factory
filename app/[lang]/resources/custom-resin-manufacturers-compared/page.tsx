import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BreadcrumbJsonLd, FaqJsonLd } from "@/lib/jsonld";

export const revalidate = 86400;

const SITE_URL = "https://resin-factory.com";
const PAGE_URL = `${SITE_URL}/en/resources/custom-resin-manufacturers-compared`;
const AUDIT_DATE = "2027-01-01";

type Props = { params: { lang: string } };

/** 仅生成英文单语种权威页（遵循英文优先深度与不制造小语种机翻页原则） */
export async function generateStaticParams() {
  return [{ lang: "en" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (params.lang !== "en") return {};
  const title = "12 Custom Resin Figurine Manufacturers Compared (2027 US Audit)";
  const description =
    "Neutral 2027 audit of 12 custom resin figurine, statue & polyresin OEM manufacturers appearing across US Page-1 sourcing queries. Public facts, visibility counts, and what to verify before paying a deposit.";
  return {
    title,
    description,
    alternates: { canonical: PAGE_URL },
    openGraph: {
      type: "article",
      url: PAGE_URL,
      siteName: "Resin Factory",
      title,
      description,
      images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og-image.jpg"] },
  };
}

type PeerRow = {
  domain: string;
  isUs?: boolean;
  base: string;
  regYear: string;
  freq: string;
  publicFact: string;
  notPublished: string;
};

/**
 * 数据源：2027-01-01 美国服务器（Vultr LA）不加引号自然搜索双页实测账本
 * 规则：纯文本域名、绝不挂外链；同频按字母序；未核实项如实标注不编数；评价中立客观
 */
const PEERS: PeerRow[] = [
  {
    domain: "jinsheu.com",
    base: "Taiwan / China",
    regYear: "2004",
    freq: "6 / 11",
    publicFact:
      "Long-running promotional gift & polyresin figurine supplier appearing consistently across polyresin and corporate resin queries.",
    notPublished:
      "Unit pricing ladders and silicone mold retirement thresholds are not published on landing pages; confirm whether casting is in-house or partner-subcontracted.",
  },
  {
    domain: "szrddm.cn",
    base: "Shenzhen, China",
    regYear: "CN domain",
    freq: "4 / 11",
    publicFact:
      "Shenzhen-based anime and collector resin statue & figurine OEM factory ranking on Page 1 for custom figurine and statue terms.",
    notPublished:
      "Published per-unit pricing ranges and export breakage replacement terms are not publicly listed; verify English project-management communication speed.",
  },
  {
    domain: "twghandicraft.com",
    base: "India",
    regYear: "2019",
    freq: "4 / 11",
    publicFact:
      "Indian polyresin showpiece and religious/decorative statue manufacturer appearing frequently on polyresin statue searches.",
    notPublished:
      "Custom IP 3D sculpting tolerances, Pantone matching standards, and EN71/ASTM F963 retail toy test workflows are not detailed online.",
  },
  {
    domain: "86fashion.net",
    base: "China",
    regYear: "NET domain",
    freq: "3 / 11",
    publicFact:
      "China-based custom resin figures manufacturer surfacing across general figurine and statue manufacturing queries.",
    notPublished:
      "Factory square footage, in-house mold ownership policy, and transparent sample-to-bulk fee schedules are not published.",
  },
  {
    domain: "demengtoy.com",
    base: "China",
    regYear: "2019",
    freq: "2 / 11",
    publicFact:
      "Multi-material art toy and designer figure OEM manufacturer covering resin, vinyl, PVC, and plush collectible runs.",
    notPublished:
      "Exact unit cost tiers and whether individual orders are handled by a dedicated resin workshop vs. multi-line assembly are not specified upfront.",
  },
  {
    domain: "happyworker.com",
    base: "Canada / China partner",
    regYear: "2001",
    freq: "2 / 11",
    publicFact:
      "North American brand specializing in custom polystone and resin figurines for entertainment studios and corporate clients.",
    notPublished:
      "Direct factory-floor pricing and exact offshore production location are not published; confirm minimum run size and direct factory access.",
  },
  {
    domain: "pietrastudio.com",
    base: "Hong Kong / China",
    regYear: "2019",
    freq: "2 / 11",
    publicFact:
      "Custom resin anime figure and collectible statue manufacturer focused on painted character sculpts.",
    notPublished:
      "Published MOQ tiers, mold fee refund rules, and third-party lab testing rates are not listed on product pages.",
  },
  {
    domain: "resin-factory.com",
    isUs: true,
    base: "Shenzhen, China",
    regYear: "2026",
    freq: "2 / 11",
    publicFact:
      "Shenzhen Heli Toys Co., Ltd. (founded 2013; domain launched 2026). 1,200 sqm in-house factory, MOQ 100, PU/polyresin/polystone casting, 12-day sampling, ~20-day bulk, bilingual NNN, client-owned molds.",
    notPublished:
      "Young domain still climbing on general plural queries (only 2/11 Page-1 appearances as of 2027-01-01). No automated online instant-checkout; quotes are reviewed manually within 12 hours.",
  },
  {
    domain: "soa-arts.com",
    base: "China",
    regYear: "2017",
    freq: "2 / 11",
    publicFact:
      "China resin sculpture and large statue factory with strong Page-1 visibility on China resin statue queries.",
    notPublished:
      "Small-batch blind-box/miniature pricing tiers and CE/ASTM toy certification fees are not listed publicly.",
  },
  {
    domain: "summit-craft.com",
    base: "China",
    regYear: "2003",
    freq: "2 / 11",
    publicFact:
      "Established China resin art toy, statue, and souvenir craft factory operating since the early 2000s.",
    notPublished:
      "Public sample lead times, revision count limits, and drop-test packaging specifications are not listed on landing pages.",
  },
  {
    domain: "grainraincraft.com",
    base: "China",
    regYear: "COM domain",
    freq: "1 / 11",
    publicFact:
      "Custom resin figurine manufacturer appearing on Page 1 for custom resin figurines manufacturer (1 appearance — treat as limited sample evidence).",
    notPublished:
      "Public pricing tables, compliance test certificates, and mold ownership clauses are not listed.",
  },
  {
    domain: "makemytoy.com",
    base: "China / Overseas",
    regYear: "COM domain",
    freq: "1 / 11",
    publicFact:
      "Multi-material plastic, vinyl, and resin figure manufacturer appearing on Page 1 for resin figurine manufacturer (1 appearance — limited sample evidence).",
    notPublished:
      "Resin-specific MOQ tiers, silicone mold lifespan limits, and breakage replacement policy are not publicly detailed.",
  },
];

const FAQS = [
  {
    q: "How was this list of custom resin figurine manufacturers compiled?",
    a: `On ${AUDIT_DATE}, we ran 11 unquoted natural US-IP searches across core resin, statue, and polyresin OEM sourcing phrases and logged every real custom manufacturing website appearing on Page 1 (Pos 1–10). Presence counts measure organic search visibility, not a paid placement or quality ranking.`,
  },
  {
    q: "Why are there no clickable outbound links to the listed factories?",
    a: "All company identifiers are intentionally displayed as plain-text domains with zero outbound hyperlinks so no website receives SEO link equity or referral bias from this audit. Buyers can copy any domain directly to inspect each factory independently.",
  },
  {
    q: "What is the difference between polyresin, polystone, and PU resin when comparing factories?",
    a: "Polyurethane (PU) resin captures razor-sharp facial and anime details with lower brittleness for collector figures; polyresin (polyester resin mixed with stone powder) offers economical weight and weather resistance for home decor, souvenirs, and garden statues; polystone uses higher stone-powder ratios for heavy display statues. Always verify which resin system a factory actually pours in-house.",
  },
  {
    q: "What should a buyer verify before paying a sample deposit to any resin factory?",
    a: "Confirm five written facts before paying: (1) whether 3D sculpting, silicone molding, casting, and hand painting happen under one roof or are subcontracted; (2) exact silicone mold retirement count (molds wear out after ~70–80 casts); (3) bilingual NNN IP protection and mold ownership; (4) drop-tested custom foam packaging and breakage replacement terms; and (5) pre-shipment golden-sample QC photos.",
  },
];

export default function ResinManufacturersComparedPage({ params }: Props) {
  if (params.lang !== "en") notFound();

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "/en" },
          { name: "Custom Resin Manufacturers Compared (2027)", url: "/en/resources/custom-resin-manufacturers-compared" },
        ]}
      />
      <FaqJsonLd items={FAQS} />

      <article className="bg-white">
        {/* Header */}
        <header className="bg-slate-50 border-b border-slate-200 py-10 md:py-14">
          <div className="max-w-5xl mx-auto px-5 sm:px-6">
            <nav className="text-xs sm:text-sm text-slate-500 mb-4 flex items-center gap-2">
              <Link href="/en" className="hover:text-brand-orange transition">Home</Link>
              <span>/</span>
              <span className="text-slate-700 font-medium">Custom Resin Manufacturers Compared</span>
            </nav>
            <p className="text-xs uppercase tracking-[0.2em] text-brand-orange font-bold mb-2">
              Independent US SERP Visibility Audit · Data Read {AUDIT_DATE}
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-brand-dark tracking-tight leading-tight mb-4">
              12 Custom Resin Figurine Manufacturers Compared (2027)
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
              Short answer: there is no single best custom resin factory for every project. The right partner depends on
              whether you need crisp PU anime collectibles, heavy polystone collector statues, or economical polyresin
              home decor and souvenirs. Below is the factual working shortlist of real OEM manufacturers that repeatedly
              appeared on US Page 1 as of <strong>{AUDIT_DATE}</strong>.
            </p>
          </div>
        </header>

        {/* Three honest opening notes */}
        <section className="py-8 md:py-10 border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-5 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
              <h2 className="text-sm uppercase tracking-wider font-bold text-brand-orange mb-2">1. Who We Are</h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                This audit is published by{" "}
                <Link href="/en" className="font-semibold text-brand-dark underline decoration-brand-orange/60 underline-offset-2 hover:text-brand-orange">
                  Resin Factory (Shenzhen Heli Toys Co., Ltd.)
                </Link>
                , a direct custom resin figurine and statue OEM factory in Shenzhen operating since 2013 with MOQ 100.
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
              <h2 className="text-sm uppercase tracking-wider font-bold text-brand-orange mb-2">2. Why We Made This Page</h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                Sourcing buyers routinely open fifteen tabs trying to separate real custom sculpting factories from
                epoxy-glue stores and wholesale directories. We logged the live US results so that comparison work does
                not fall on the buyer.
              </p>
            </div>
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-5">
              <h2 className="text-sm uppercase tracking-wider font-bold text-amber-800 mb-2">3. One Honest Note</h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                Our own domain (<code>resin-factory.com</code>) launched in March 2026 and currently holds only{" "}
                <strong>2 / 11</strong> Page-1 spots in this dataset. We list ourselves with the exact same rule as
                every competitor — no paid spots, no hype rankings.
              </p>
            </div>
          </div>
        </section>

        {/* Methodology */}
        <section className="py-8 md:py-12 border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-5 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-4">
              How We Audited These Manufacturers (Methodology)
            </h2>
            <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
              <p>
                On <strong>{AUDIT_DATE}</strong>, we queried <strong>11 core unquoted B2B resin, statue, and polyresin OEM sourcing phrases</strong>{" "}
                from a US Los Angeles IP and inspected both Page 1 (Positions 1–10) and Page 2 (Positions 11–20) via full-page screenshots.
                Every genuine custom manufacturing entity appearing on Page 1 earned <strong>1 point per query</strong> (ties listed alphabetically).
              </p>
              <p>
                <strong>Non-factory platforms excluded from the factory table (market findings):</strong>{" "}
                <code>youtube.com</code> appeared on <strong>11 / 11</strong> Page-1 results,{" "}
                <code>made-in-china.com</code> on <strong>8 / 11</strong>,{" "}
                <code>dir.indiamart.com</code> and <code>justdial.com</code> on <strong>5 / 11</strong> (heavily concentrated on polyresin queries),
                and <code>globalsources.com</code> on <strong>4 / 11</strong>. DIY liquid epoxy retailers (e.g., craft resin glue brands) were also excluded
                because they sell raw liquid chemicals rather than custom sculpted figurines.
              </p>
              <p className="text-xs sm:text-sm text-slate-500">
                Neutrality policy: Names are shown as plain-text domains, not clickable links — deliberately no outbound links to keep this list neutral. Copy any domain to verify independently. Presence is a search-visibility measure, not a quality ranking.
              </p>
            </div>
          </div>
        </section>

        {/* Main comparison table */}
        <section className="py-8 md:py-12 border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-5 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-6">
              12 Custom Resin &amp; Polyresin Manufacturers: US Page-1 Audit Table
            </h2>
            <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-sm">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-brand-dark text-white">
                    <th className="py-3.5 px-4 font-semibold whitespace-nowrap">Domain (Plain Text)</th>
                    <th className="py-3.5 px-3 font-semibold whitespace-nowrap">Base</th>
                    <th className="py-3.5 px-3 font-semibold text-center whitespace-nowrap">Domain Reg.</th>
                    <th className="py-3.5 px-3 font-semibold text-center whitespace-nowrap">US P1 Freq.</th>
                    <th className="py-3.5 px-4 font-semibold">Verified Public Fact + What Is Not Published</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {PEERS.map((p) => (
                    <tr key={p.domain} className={p.isUs ? "bg-orange-50/50" : "bg-white even:bg-slate-50/60"}>
                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <span className="font-mono font-bold text-brand-dark">{p.domain}</span>
                        {p.isUs && (
                          <span className="ml-2 inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-brand-orange text-white">
                            this is us
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-3 align-top text-slate-700 whitespace-nowrap">{p.base}</td>
                      <td className="py-4 px-3 align-top text-center text-slate-600 whitespace-nowrap">{p.regYear}</td>
                      <td className="py-4 px-3 align-top text-center font-bold text-brand-dark whitespace-nowrap">{p.freq}</td>
                      <td className="py-4 px-4 align-top space-y-2">
                        <p className="text-slate-700 leading-relaxed">{p.publicFact}</p>
                        <p className="text-xs text-amber-900 bg-amber-50 border-l-2 border-amber-500 px-3 py-2 rounded-r">
                          <strong>Not published / verify before deposit:</strong> {p.notPublished}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500 mt-3">
              Data read date: {AUDIT_DATE}. Ties listed alphabetically. Only custom figurine, statue, and polyresin OEM websites are included.
            </p>
          </div>
        </section>

        {/* Related internal lines */}
        <section className="py-8 md:py-12 bg-slate-50 border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-5 sm:px-6">
            <h2 className="text-2xl font-bold text-brand-dark mb-4">
              Explore Our In-House Resin &amp; Polyresin Production Lines
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mb-6">
              If you want to benchmark one direct Shenzhen factory alongside the companies above, inspect our exact specs and MOQ 100 capabilities:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { title: "Custom Polyresin Figurines", href: "/en/products/custom-polyresin-figurines", note: "Polyresin & stone-filled decor · MOQ 100" },
                { title: "Custom Resin Statues", href: "/en/products/custom-resin-statues", note: "Collector polystone & PU statues · MOQ 100" },
                { title: "IP-Based Resin Figurines", href: "/en/products/ip-based-resin-figurines", note: "Fine-detail PU character figures" },
                { title: "Custom Resin Dioramas", href: "/en/products/custom-resin-dioramas", note: "Mixed-media scenes & clear epoxy water" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="bg-white border border-slate-200 hover:border-brand-orange rounded-xl p-4 transition group"
                >
                  <div className="font-bold text-brand-dark text-sm group-hover:text-brand-orange transition mb-1">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-500 mb-2">{item.note}</div>
                  <span className="text-xs font-semibold text-brand-orange">View specs →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-10 md:py-14">
          <div className="max-w-5xl mx-auto px-5 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-dark mb-6">
              Frequently Asked Questions on Comparing Resin Factories
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FAQS.map((f, i) => (
                <div key={i} className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                  <h3 className="text-base font-bold text-brand-dark mb-2">{f.q}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="bg-brand-dark text-white py-12 md:py-16">
          <div className="max-w-3xl mx-auto px-5 sm:px-6 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3 text-white">
              Need a Direct Factory Benchmark Quote for Your Design?
            </h2>
            <p className="text-white/90 text-sm sm:text-base mb-7">
              Send your sketch, reference photo, or 3D file to compare our MOQ 100 unit price, mold fee, and 12-day
              sample schedule against any factory on this list.
            </p>
            <Link
              href="/en/contact"
              className="inline-block bg-brand-orange hover:bg-brand-orangeDark text-white font-semibold px-8 py-3.5 rounded-full transition text-sm sm:text-base"
            >
              Get a Free 12-Hour Quote
            </Link>
          </div>
        </section>
      </article>
    </>
  );
}
