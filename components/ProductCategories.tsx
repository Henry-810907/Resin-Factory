import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/settings";
import { PRODUCT_PAGE_SLUGS, PRODUCT_UI_LABELS } from "@/lib/product-pages";

type Props = { dict: Dictionary["productCategories"]; lang: Locale };

const IMAGES = [
  "/pictures/ip-based-resin-figurines.jpg",
  "/pictures/cultural-tourism-souvenirs.jpg",
  "/pictures/large-sculpture-replicas.jpg",
  "/pictures/product-parts-accessories.jpg",
  "/pictures/mascot-promotional-items.jpg",
  "/pictures/home-decor-figurines.jpg",
  "/pictures/car-dashboard-figurines.jpg",
  "/pictures/blind-box-series.jpg",
  "/pictures/resin-keychains.jpg",
];

export default function ProductCategories({ dict, lang }: Props) {
  const ui = PRODUCT_UI_LABELS[lang];
  return (
    <section className="bg-slate-50 py-6 md:py-12">
      <div className="max-w-7xl mx-auto px-5 sm:px-6">
        <div className="text-center mb-5 md:mb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-brand-orange font-bold mb-2 sm:mb-3">{dict.kicker}</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brand-dark mb-3 sm:mb-4 tracking-tight">{dict.title}</h2>
          <p className="text-slate-500 text-sm sm:text-base md:text-lg max-w-2xl mx-auto">{dict.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {/* 首页保持 3×3 = 9 个产品线；第 10 个（Resin Statues）只在导航菜单与 /products 列表展示 */}
          {dict.categories.slice(0, 9).map((cat, i) => (
            <Link
              key={cat.title}
              href={`/${lang}/products/${PRODUCT_PAGE_SLUGS[i]}`}
              className="group block bg-white rounded-xl overflow-hidden shadow-sm border border-slate-200 hover:border-brand-orange hover:shadow-md hover:-translate-y-1 transition"
            >
              <div className="relative w-full aspect-square">
                <Image
                  src={IMAGES[i]}
                  alt={cat.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  quality={85}
                  className="object-cover group-hover:scale-105 transition duration-300"
                />
              </div>
              <div className="p-5">
                <h3 className="text-base sm:text-lg font-bold text-brand-dark group-hover:text-brand-orange transition mb-2">{cat.title}</h3>
                <p className="text-slate-600 leading-relaxed text-sm mb-3">{cat.desc}</p>
                <span className="inline-block text-xs sm:text-sm font-semibold text-brand-orange">
                  {ui.cardCta}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
