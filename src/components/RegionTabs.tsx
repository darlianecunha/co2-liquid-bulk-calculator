// ============================================================
// DecarbPort — top bar with the two audience tabs (Brasil / Europe)
// ============================================================

import { Anchor } from "lucide-react";
import { REGIOES, Regiao } from "@/lib/i18n";

export default function RegionTabs({ regiao, onChange, label }: { regiao: Regiao; onChange: (r: Regiao) => void; label: string }) {
  return (
    <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-3xl mx-auto px-4 h-12 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800">
          <Anchor className="w-4 h-4 text-blue-600" /> DecarbPort
        </span>
        <div role="tablist" aria-label={label} className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium">
          {(Object.keys(REGIOES) as Regiao[]).map((r) => {
            const ativo = r === regiao;
            return (
              <a
                key={r}
                role="tab"
                aria-selected={ativo}
                href={REGIOES[r].path}
                lang={REGIOES[r].lang}
                onClick={(e) => { e.preventDefault(); onChange(r); }}
                className={
                  "px-4 py-1.5 rounded-md transition-colors " +
                  (ativo ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-800")
                }
              >
                {REGIOES[r].tab}
              </a>
            );
          })}
        </div>
      </div>
    </header>
  );
}
