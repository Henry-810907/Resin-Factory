import type { Dictionary } from "@/i18n/get-dictionary";

type Props = { dict: Dictionary["homepageFaq"] };

/**
 * 纯静态全展开卡片式 FAQ（2 列对称网格）：
 * - 100% SSR HTML 直出全部问答，Googlebot 与 AI 爬虫（ChatGPT/Claude/Perplexity）无需 JS 即可完整读取
 */
export default function FAQ({ dict }: Props) {
  return (
    <section className="bg-slate-50 py-8 md:py-14">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <div className="text-center mb-6 md:mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-brand-orange font-bold mb-2 sm:mb-3">
            {dict.kicker}
          </p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brand-dark mb-3 sm:mb-4 tracking-tight">
            {dict.title}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dict.items.map((item, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col"
            >
              <div className="flex items-start gap-3 mb-2.5">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-brand-orange/10 text-brand-orange font-bold text-xs flex-shrink-0 mt-0.5">
                  Q{i + 1}
                </span>
                <h3 className="font-bold text-brand-dark text-sm sm:text-base leading-snug">
                  {item.q}
                </h3>
              </div>
              <p className="text-slate-600 leading-relaxed text-sm pl-9">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
