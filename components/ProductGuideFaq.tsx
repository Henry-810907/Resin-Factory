interface ProductGuideFaqProps {
  title: string;
  items: {
    q: string;
    a: string;
  }[];
}

/**
 * 纯静态全展开卡片式 FAQ（取消 JS 折叠，确保搜索引擎与 AI 爬虫 100% 直读）
 */
export default function ProductGuideFaq({ title, items }: ProductGuideFaqProps) {
  return (
    <section className="bg-slate-50 py-8 md:py-12">
      <div className="max-w-5xl mx-auto px-5 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-brand-dark mb-6 md:mb-8">
          {title}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
            >
              <div className="flex items-start gap-2.5 mb-2">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-brand-orange/10 text-brand-orange font-bold text-xs flex-shrink-0 mt-0.5">
                  Q{i + 1}
                </span>
                <h3 className="font-bold text-brand-dark text-sm sm:text-base leading-snug">
                  {item.q}
                </h3>
              </div>
              <p className="text-slate-600 leading-relaxed text-sm pl-8.5">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
