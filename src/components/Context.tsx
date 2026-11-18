// ============================================================
// DecarbPort — regulatory context for the selected audience
// ============================================================

import { Scale } from "lucide-react";
import { Textos } from "@/lib/i18n";

export default function Context({ t }: { t: Textos }) {
  const c = t.context;
  return (
    <section className="max-w-3xl mx-auto px-4 pb-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2" style={{ fontFamily: "'Fraunces', serif" }}>
          <Scale className="w-4 h-4 text-blue-600" /> {c.title}
        </h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {c.cards.map((card) => (
            <div key={card.title} className="flex flex-col gap-1.5">
              <h3 className="text-sm font-semibold text-slate-800">{card.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{card.text}</p>
              {card.link && (
                <a href={card.link.href} target="_blank" rel="noopener" className="text-xs text-blue-600 hover:underline mt-auto">
                  {card.link.label} →
                </a>
              )}
            </div>
          ))}
        </div>
        <p className="text-[11px] text-slate-400">{c.disclaimer}</p>
      </div>
    </section>
  );
}
