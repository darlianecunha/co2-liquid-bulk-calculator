// ============================================================
// DecarbPort — method and sources (shown below the calculator)
// ============================================================

import { TABELA_PAUX_GL, TABELA_PAUX_QUIMICO, TABELA_PAUX_GAS, FaixaPotencia, SFC_MA, CF_MGO, CF_CH4_MGO, CF_N2O_MGO, GWP_CH4, GWP_N2O } from "@/lib/co2-granelliquido";
import { LINKS, Textos } from "@/lib/i18n";

export default function Method({ t, locale }: { t: Textos; locale: string }) {
  const m = t.method;
  const n = (v: number) => v.toLocaleString(locale, { maximumFractionDigits: 5 });
  const formula = [
    `${m.fEnergy} = ${m.fEnergyR}`,
    `${m.fFuel} = ${m.fFuelR} (${SFC_MA} g/kWh) / ${n(1_000_000)}`,
    `CO₂ (t) = ${m.fCo2R} (${n(CF_MGO)} ${m.fCo2Unit})`,
    `CO₂e (t) = CO₂ + ${GWP_CH4} × CH₄ + ${GWP_N2O} × N₂O   (CH₄ ${n(CF_CH4_MGO)} t/t, N₂O ${n(CF_N2O_MGO)} t/t, GWP100 AR5)`,
    `${m.fGrid} = ${m.fGridR}`,
    `${m.fNet} = ${m.fNetR}`,
  ].join("\n");
  const tabelaSimples = (titulo: string, linhas: FaixaPotencia[]) => (
    <table className="w-full text-xs border border-slate-200">
      <thead className="bg-slate-50 text-slate-600">
        <tr>
          <th className="text-left px-3 py-2 font-semibold">{titulo}</th>
          <th className="text-right px-3 py-2 font-semibold">kW</th>
        </tr>
      </thead>
      <tbody>
        {linhas.map((f, i) => (
          <tr key={f.min} className="border-t border-slate-100">
            <td className="px-3 py-1.5 font-mono text-slate-700 whitespace-nowrap">
              {i === linhas.length - 1 ? `${n(f.min)} +` : `${n(f.min)} – ${n(f.max)}`}
            </td>
            <td className="px-3 py-1.5 font-mono text-right text-slate-700">{n(f.potenciaKW)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <section id="method" className="max-w-3xl mx-auto px-4 pb-8 scroll-mt-16">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-5">
        <h2 className="text-lg font-bold text-slate-800" style={{ fontFamily: "'Fraunces', serif" }}>
          {m.title}
        </h2>

        <div className="space-y-2 text-sm text-slate-600">
          <p>{m.intro}</p>
          <pre className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono text-slate-700 overflow-x-auto">
            {formula}
          </pre>
          <p>{m.pauxNote}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-slate-200 rounded-lg overflow-hidden">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="text-left px-3 py-2 font-semibold">{m.thBand}</th>
                <th className="text-left px-3 py-2 font-semibold">{m.thClass}</th>
                <th className="text-right px-3 py-2 font-semibold">{m.thPaux}</th>
              </tr>
            </thead>
            <tbody>
              {TABELA_PAUX_GL.map((f) => (
                <tr key={f.dwtMin} className="border-t border-slate-100">
                  <td className="px-3 py-1.5 font-mono text-slate-700 whitespace-nowrap">
                    {n(f.dwtMin)} – {n(f.dwtMax)}
                  </td>
                  <td className="px-3 py-1.5 text-slate-700">{f.classe}</td>
                  <td className="px-3 py-1.5 font-mono text-right text-slate-700">{n(f.potenciaKW)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-sm text-slate-600">{m.pauxOther}</p>
        <div className="grid sm:grid-cols-2 gap-3 items-start">
          {tabelaSimples(m.thChem, TABELA_PAUX_QUIMICO)}
          {tabelaSimples(m.thGas, TABELA_PAUX_GAS)}
        </div>

        <div className="text-xs text-slate-500 space-y-1.5">
          <p><strong className="text-slate-700">{m.scopeTitle}</strong> {m.scope}</p>
          <p><strong className="text-slate-700">{m.opsTitle}</strong> {m.ops}</p>
          <p><strong className="text-slate-700">{m.priceTitle}</strong> {m.price}</p>
        </div>

        <div className="text-xs text-slate-500">
          <p className="font-semibold text-slate-700 mb-1">{m.sources}</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              IMO (2020). <a className="text-blue-600 hover:underline" target="_blank" rel="noopener" href="https://www.imo.org/en/ourwork/environment/pages/fourth-imo-greenhouse-gas-study-2020.aspx">Fourth IMO GHG Study 2020</a>. {m.src1}
            </li>
            <li>{m.src2a} {n(CF_MGO)} {m.src2b}</li>
            <li>{m.src3}</li>
            <li>
              Cunha, D. R., Oliveira, C. B. M., Santos, V. R. P., &amp; Pinheiro, R. E. P. (2026). At-berth CO₂ emissions at a Brazilian bulk-heavy multi-cargo port: Drivers, shore power potential and implications for port decarbonisation management. <em>Case Studies on Transport Policy</em>, 26, 102005. <a className="text-blue-600 hover:underline" target="_blank" rel="noopener" href={LINKS.cstp}>doi:10.1016/j.cstp.2026.102005</a>
            </li>
          </ul>
        </div>

        <div id="cite" className="text-xs text-slate-600 bg-blue-50/60 border border-blue-100 rounded-lg px-4 py-3 space-y-2">
          <p className="font-semibold text-slate-800">{m.citeTitle}</p>
          <p>{m.citeIntro}</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              Cunha, D. R., &amp; Oliveira, C. B. M. (2026). <em>{m.citeTool}</em>. <a className="text-blue-600 hover:underline" href="https://www.decarbport.com">https://www.decarbport.com</a>
            </li>
            <li>
              Cunha, D. R., Oliveira, C. B. M., Santos, V. R. P., &amp; Pinheiro, R. E. P. (2026). At-berth CO₂ emissions at a Brazilian bulk-heavy multi-cargo port: Drivers, shore power potential and implications for port decarbonisation management. <em>Case Studies on Transport Policy</em>, 26, 102005. <a className="text-blue-600 hover:underline" target="_blank" rel="noopener" href={LINKS.cstp}>https://doi.org/10.1016/j.cstp.2026.102005</a>
            </li>
            <li>
              Cunha, D. R., &amp; Oliveira, C. B. M. (2026). <em>maritime-co2: OPS-avoidable at-berth CO₂ for liquid bulk (tanker) vessels</em> [{m.citeSoftware}]. Zenodo. <a className="text-blue-600 hover:underline" target="_blank" rel="noopener" href={LINKS.maritimeco2}>https://doi.org/10.5281/zenodo.20708090</a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
