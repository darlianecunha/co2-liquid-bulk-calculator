// ============================================================
// DecarbPort — landing section shown above the calculator
// ============================================================

import { Anchor, ArrowDown } from "lucide-react";
import { Textos } from "@/lib/i18n";

export default function Landing({ t }: { t: Textos }) {
  const l = t.landing;
  return (
    <section className="max-w-3xl mx-auto px-4 pt-10 pb-6">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600/10 mb-3">
          <Anchor className="w-7 h-7 text-blue-600" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600 mb-2">DecarbPort</p>
        <h1
          className="text-3xl sm:text-4xl font-bold text-slate-800 leading-tight"
          style={{ fontFamily: "'Fraunces', serif" }}
        >
          {l.h1}
        </h1>
        <p className="text-base text-slate-600 mt-3 max-w-xl mx-auto">{l.intro}</p>
        <div className="flex flex-wrap justify-center gap-2 mt-4 text-xs">
          <a href="#calculator" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700">
            {l.btnCalc} <ArrowDown className="w-3.5 h-3.5" />
          </a>
          <a href="#method" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium hover:border-slate-400">
            {l.btnMethod}
          </a>
        </div>
      </div>
    </section>
  );
}
