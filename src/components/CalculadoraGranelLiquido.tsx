// ============================================================
// CO₂ Emissions Calculator — Liquid Bulk Vessels (Tankers)
// Module: auxiliary engine at berth
// Methodology: Fourth IMO GHG Study 2020 + MEPC.282(70) + MEPC.391(81)
// ============================================================

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  calcularEmissoes, calcularTempoHoras, formatarNumero,
  formatarTempo, getPotenciaMotorAux, getClasse,
  CARGAS_GRANEL_LIQUIDO, ResultadoOPS, lerNumero, tipoPorCarga, calcularOps,
  SFC_MA, MOEDAS, Moeda, TipoNavio,
} from "@/lib/co2-granelliquido";
import { REGIOES, Regiao, Textos } from "@/lib/i18n";
import { Ship, Clock, Anchor, Leaf, AlertCircle, Sparkles, Eraser, Plug } from "lucide-react";

interface FormData {
  vesselName: string;
  imo: string;
  dwt: string;
  berthing: string;
  unberthing: string;
}

const INPUT = "w-full h-9 px-3 rounded-lg border border-slate-300 text-sm font-mono bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/40";
const moedaDe = (code: string) => MOEDAS.find(x => x.code === code) || MOEDAS[0];
// Reference price as text in the tab's number format (no thousands separator, so it parses back)
const refTexto = (m: Moeda, locale: string) =>
  m.ref === null ? "" : m.ref.toLocaleString(locale, { useGrouping: false, maximumFractionDigits: 2 });

export default function CalculadoraGranelLiquido({ t, regiao }: { t: Textos; regiao: Regiao }) {
  const cfg = REGIOES[regiao];
  const c = t.calc;
  const fmt = (v: number, casas = 2) => formatarNumero(v, casas, cfg.locale);

  const [resultado, setResultado] = useState<ResultadoOPS | null>(null);
  const [cargo, setCargo] = useState<string>("");
  const [moeda, setMoeda] = useState<Moeda>(() => moedaDe(cfg.moeda));
  const [creditValue, setCreditValue] = useState<string>(() => refTexto(moedaDe(cfg.moeda), cfg.locale));
  const [hoursDirect, setHoursDirect] = useState<string>("");
  const [gridValue, setGridValue] = useState<string>(cfg.rede.padrao);
  // Tanker type: suggested by the cargo, unless the user picks one
  const [tipoManual, setTipoManual] = useState<TipoNavio | null>(null);
  const tipo = tipoManual ?? tipoPorCarga(cargo);
  function changeCargo(v: string) { setCargo(v); setTipoManual(null); }

  const { register, watch, setValue, reset, formState: { errors } } = useForm<FormData>({
    defaultValues: { vesselName: "", imo: "", dwt: "", berthing: "", unberthing: "" },
  });

  const w = watch();

  // Hours at berth: from the two timestamps, or typed directly
  const hoursTyped = lerNumero(hoursDirect);
  const berthingTimeH = hoursDirect.trim()
    ? (isNaN(hoursTyped) ? 0 : Math.max(0, hoursTyped))
    : ((w.berthing && w.unberthing) ? Math.max(0, calcularTempoHoras(w.berthing, w.unberthing)) : 0);

  useEffect(() => {
    const dwt = parseFloat(w.dwt);
    if (!w.dwt || isNaN(dwt) || dwt <= 0) { setResultado(null); return; }
    if (berthingTimeH <= 0) { setResultado(null); return; }
    setResultado(calcularEmissoes(dwt, berthingTimeH, tipo));
  }, [w.dwt, berthingTimeH, tipo]);

  // Each audience tab starts on its own currency and grid factor
  useEffect(() => { changeCurrency(cfg.moeda); setGridValue(cfg.rede.padrao); }, [regiao]);

  const dwt = parseFloat(w.dwt || "0") || 0;
  const creditUnitValue = lerNumero(creditValue) || 0;

  function changeCurrency(code: string) {
    const m = moedaDe(code);
    setMoeda(m); setCreditValue(refTexto(m, cfg.locale));
  }
  function loadExample() {
    const e = cfg.exemplo;
    setValue("vesselName", e.nome); setValue("imo", e.imo); setValue("dwt", e.dwt);
    setValue("berthing", ""); setValue("unberthing", ""); setHoursDirect(e.horas); changeCargo(e.carga);
  }
  function clearAll() {
    reset(); setHoursDirect(""); changeCargo(""); setResultado(null);
  }
  const datesReversed = !hoursDirect.trim() && !!(w.berthing && w.unberthing) &&
    calcularTempoHoras(w.berthing, w.unberthing) <= 0;
  // Grid factor typed in the tab's unit, converted to tCO₂/MWh
  const gridFactor = lerNumero(gridValue) / cfg.rede.divisor;
  const ops = resultado && gridValue.trim() && gridFactor >= 0
    ? calcularOps(resultado.energiaKWh, resultado.co2MgoT, gridFactor) : null;
  const totalCredit = resultado ? resultado.co2eT * creditUnitValue : 0; // CO2e: EU ETS covers CH4 and N2O from 2026

  return (
    <div className="p-4">
      <div className="max-w-xl mx-auto space-y-5">

        {/* ── Header ── */}
        <div className="text-center pt-2 pb-1">
          <h2 className="text-2xl font-bold text-slate-800" style={{ fontFamily: "'Fraunces', serif" }}>
            {c.title}
          </h2>
          <p className="text-sm text-slate-500 mt-1">{c.subtitle}</p>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs">
            <button type="button" onClick={loadExample}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 font-medium hover:bg-blue-100">
              <Sparkles className="w-3.5 h-3.5" /> {c.loadExample}
            </button>
            <button type="button" onClick={clearAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 font-medium hover:border-slate-300">
              <Eraser className="w-3.5 h-3.5" /> {c.clear}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-5">

          {/* ── Vessel identification ── */}
          <fieldset className="space-y-3">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-3">
              <Anchor className="w-3.5 h-3.5" /> {c.legendVessel}
            </legend>
            <div className="space-y-1.5">
              <label htmlFor="vesselName" className="text-xs font-medium text-slate-700">{c.vesselName}</label>
              <input id="vesselName" placeholder={c.vesselPlaceholder} className={INPUT + " uppercase"} {...register("vesselName")} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="imo" className="text-xs font-medium text-slate-700">{c.imo}</label>
                <input id="imo" placeholder="9123456" className={INPUT} {...register("imo")} />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="dwt" className="text-xs font-medium text-slate-700">
                  {tipo === "GAS" ? c.capacity : c.dwt} <span className="text-red-500">*</span>
                </label>
                <input id="dwt" type="number" placeholder="105000" className={INPUT}
                  {...register("dwt", { required: true, min: 1 })} />
                {errors.dwt && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {c.dwtError}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="cargo" className="text-xs font-medium text-slate-700">{c.cargoType}</label>
                  <select id="cargo" value={cargo} onChange={e => changeCargo(e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/40">
                    <option value="">{c.selectCargo}</option>
                    {CARGAS_GRANEL_LIQUIDO.map(x => (
                      <option key={x} value={x}>{t.cargas[x] || x}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="tipo" className="text-xs font-medium text-slate-700">{c.typeLabel}</label>
                  <select id="tipo" value={tipo} onChange={e => setTipoManual(e.target.value as TipoNavio)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/40">
                    {(["OIL", "CHEMICAL", "GAS"] as TipoNavio[]).map(x => (
                      <option key={x} value={x}>{c.types[x]}</option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="text-[11px] text-slate-400">{c.typeHint}</p>
              {tipo === "GAS" && (
                <p className="text-xs text-amber-700 flex items-start gap-1">
                  <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" /> {c.gasNote}
                </p>
              )}
            </div>
            {/* Vessel class — auto */}
            {dwt > 0 && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 bg-blue-50 rounded-lg px-3 py-2 text-xs">
                <Ship className="w-3.5 h-3.5 text-blue-500" />
                <span className="font-semibold text-blue-700">{c.types[tipo]}</span>
                {tipo !== "GAS" && (
                  <>
                    <span className="text-slate-600">· {c.classLabel}</span>
                    <span className="font-semibold text-blue-700">{getClasse(dwt)}</span>
                  </>
                )}
                <span className="text-slate-400 ml-auto">
                  {c.auxEngine}: {fmt(getPotenciaMotorAux(dwt, tipo), 0)} kW · SFC: {SFC_MA} g/kWh
                </span>
              </div>
            )}
          </fieldset>

          {/* ── Carbon price ── */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2">
              <Leaf className="w-3.5 h-3.5 text-green-600" /> {c.legendCarbon}
            </legend>
            <div className="grid grid-cols-[auto_1fr] sm:grid-cols-[auto_1fr_1fr] gap-3 items-end">
              <div className="space-y-1.5">
                <label htmlFor="currency" className="block text-xs font-medium text-slate-700">{c.currency}</label>
                <select id="currency" value={moeda.code} onChange={e => changeCurrency(e.target.value)}
                  className="h-9 px-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/40">
                  {MOEDAS.map(m => <option key={m.code} value={m.code}>{m.code}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="creditValue" className="block text-xs font-medium text-slate-700">{c.price} ({moeda.code}/tCO₂e)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-medium">{moeda.symbol}</span>
                  <input id="creditValue" type="text" inputMode="decimal"
                    placeholder={refTexto(moeda, cfg.locale)}
                    className={INPUT + " pl-9"}
                    value={creditValue} onChange={e => setCreditValue(e.target.value)} />
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1 bg-green-50 rounded-lg px-3 py-2 text-xs border border-green-100">
                {moeda.ref === null ? (
                  <p className="text-slate-500">{c.noRef}</p>
                ) : (
                  <>
                    <p className="text-slate-500">{c.refLabels[moeda.code]}</p>
                    <p className="font-mono font-semibold text-green-700">{moeda.symbol} {fmt(moeda.ref)} / tCO₂e</p>
                    <p className="text-slate-400 mt-0.5">{c.refNote}</p>
                  </>
                )}
              </div>
            </div>
          </fieldset>

          {/* ── Auxiliary engine at berth ── */}
          <div className="rounded-xl border-2 border-blue-200 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-blue-50/60 border-b border-blue-200">
              <Clock className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span className="text-sm font-semibold text-slate-700">{c.blockTitle}</span>
              <span className="text-xs text-slate-400 ml-auto">SFC: {SFC_MA} g/kWh</span>
            </div>
            <div className="px-4 py-4 bg-white space-y-3">
              <p className="text-xs text-slate-500">{c.blockDesc}</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="berthing" className="text-xs font-medium text-slate-700">{c.berthing}</label>
                  <input id="berthing" type="datetime-local" className={INPUT} {...register("berthing")} />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="unberthing" className="text-xs font-medium text-slate-700">{c.unberthing}</label>
                  <input id="unberthing" type="datetime-local" className={INPUT} {...register("unberthing")} />
                </div>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="hoursDirect" className="text-xs font-medium text-slate-700">{c.hoursDirect}</label>
                <input id="hoursDirect" type="text" inputMode="decimal" placeholder={c.hoursPlaceholder}
                  className={INPUT} value={hoursDirect} onChange={e => setHoursDirect(e.target.value)} />
                <p className="text-[11px] text-slate-400">{c.hoursNote}</p>
              </div>
              {datesReversed && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> {c.datesReversed}
                </p>
              )}
              {berthingTimeH > 0 && (
                <div className="flex justify-between items-center text-xs bg-slate-50 rounded px-2.5 py-1.5 border border-slate-100">
                  <span className="text-slate-500">{c.timeAtBerth}</span>
                  <span className="font-mono font-semibold text-blue-600">{formatarTempo(berthingTimeH)}</span>
                </div>
              )}
            </div>
          </div>

          {/* ── Results ── */}
          {resultado && resultado.co2MgoT > 0 && (
            <div className="space-y-3 pt-1" aria-live="polite">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-white rounded-xl border-2 border-blue-200 p-3 space-y-1">
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">CO₂ (t)</p>
                  <p className="font-mono font-bold text-xl text-blue-600 leading-none">{fmt(resultado.co2MgoT, 4)}</p>
                  <p className="text-xs text-slate-400">{c.co2Sub}</p>
                </div>
                <div className="bg-white rounded-xl border-2 border-indigo-200 p-3 space-y-1">
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">CO₂e (t)</p>
                  <p className="font-mono font-bold text-xl text-indigo-600 leading-none">{fmt(resultado.co2eT, 4)}</p>
                  <p className="text-xs text-slate-400">{c.co2eSub}</p>
                </div>
                <div className="col-span-2 sm:col-span-1 bg-white rounded-xl border-2 border-green-200 p-3 space-y-1">
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{c.carbonValue}</p>
                  {creditUnitValue > 0 ? (
                    <>
                      <p className="font-mono font-bold text-xl text-green-600 leading-none">{moeda.symbol} {fmt(totalCredit)}</p>
                      <p className="text-xs text-slate-400">× {moeda.symbol} {fmt(creditUnitValue)}/tCO₂e</p>
                    </>
                  ) : (
                    <p className="text-xs text-slate-400 pt-1">{moeda.symbol} · {c.enterPrice}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
                <p className="text-slate-500">{c.fuel}: <span className="font-mono font-semibold text-slate-700">{fmt(resultado.combustivelMgoT, 4)} t</span></p>
                <p className="text-slate-500">{c.energy}: <span className="font-mono font-semibold text-slate-700">{fmt(resultado.energiaKWh, 0)} kWh</span></p>
              </div>

              {/* ── Shore power: net avoided emissions ── */}
              <div className="rounded-xl border-2 border-emerald-200 overflow-hidden">
                <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50/70 border-b border-emerald-200">
                  <Plug className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span className="text-sm font-semibold text-slate-700">{c.opsTitle}</span>
                </div>
                <div className="px-3 py-3 bg-white space-y-3">
                  <div className="grid sm:grid-cols-[minmax(0,11rem)_1fr] gap-3 items-start">
                    <div className="space-y-1.5">
                      <label htmlFor="gridValue" className="block text-xs font-medium text-slate-700">{c.gridLabel} ({cfg.rede.unidade})</label>
                      <input id="gridValue" type="text" inputMode="decimal" className={INPUT}
                        value={gridValue} onChange={e => setGridValue(e.target.value)} />
                    </div>
                    <p className="text-xs text-slate-500 sm:pt-5">
                      {c.gridRef}{" "}
                      <a href={c.gridHref} target="_blank" rel="noopener" className="text-blue-600 hover:underline whitespace-nowrap">{c.gridLink} →</a>
                    </p>
                  </div>
                  {ops ? (
                    <div className="grid grid-cols-3 gap-3 text-xs" id="ops-result">
                      <div>
                        <p className="text-slate-500">{c.opsGrid}</p>
                        <p className="font-mono font-semibold text-slate-700">{fmt(ops.redeT, 4)} t</p>
                      </div>
                      <div>
                        <p className="text-slate-500">{c.opsNet}</p>
                        <p className="font-mono font-bold text-emerald-700">{fmt(ops.evitadoT, 4)} t</p>
                      </div>
                      <div>
                        <p className="text-slate-500">{c.opsCut}</p>
                        <p className="font-mono font-bold text-emerald-700">{fmt(ops.reducaoPct, 1)}%</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">{c.gridEmpty}</p>
                  )}
                  <p className="text-[11px] text-slate-400">{c.opsNote}</p>
                </div>
              </div>

              <p className="text-xs text-slate-500 bg-indigo-50/60 border border-indigo-100 rounded-lg px-3 py-2">
                <strong>CO₂e</strong> = {c.co2eNote}
              </p>
              <p className="text-xs text-slate-500 bg-amber-50/60 border border-amber-100 rounded-lg px-3 py-2">
                <strong>{c.scopeTitle}</strong> {c.scopeNote}
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
