// ============================================================
// CO₂ Emissions — Liquid Bulk Vessels (Tankers)
// Module: Auxiliary Engine (OPS)
// Source: Fourth IMO GHG Study 2020 + MEPC.282(70) + MEPC.391(81)
// SFC Auxiliary Engine: 185 g/kWh
// CF CO₂ MGO/MDO: 3.206 tCO₂/t
// ============================================================

// ── Vessel Classes (Liquid Bulk / Tankers) ──────────────────────────────────
export type ClasseNavio =
  | "HANDYSIZE"
  | "HANDYMAX"
  | "PANAMAX"
  | "AFRAMAX"
  | "SUEZMAX"
  | "VLCC"
  | "ULCC";

export interface FaixaDWT {
  dwtMin: number;
  dwtMax: number;
  potenciaKW: number;
  classe: ClasseNavio;
}

// ── Tabela PAUX — Auxiliary Engine Power (OPS / Berthed) ───────────────────
// Source: Fourth IMO GHG Study 2020, Table 17 (oil tanker, auxiliary engine at berth)
export const TABELA_PAUX_GL: FaixaDWT[] = [
  { dwtMin: 0,      dwtMax: 4999,   potenciaKW: 250,  classe: "HANDYSIZE" },
  { dwtMin: 5000,   dwtMax: 9999,   potenciaKW: 375,  classe: "HANDYSIZE" },
  { dwtMin: 10000,  dwtMax: 19999,  potenciaKW: 690,  classe: "HANDYSIZE" },
  { dwtMin: 20000,  dwtMax: 35000,  potenciaKW: 720,  classe: "HANDYSIZE" },
  { dwtMin: 35001,  dwtMax: 59999,  potenciaKW: 720,  classe: "HANDYMAX"  },
  { dwtMin: 60000,  dwtMax: 79999,  potenciaKW: 620,  classe: "PANAMAX"   },
  { dwtMin: 80000,  dwtMax: 119999, potenciaKW: 800,  classe: "AFRAMAX"   },
  { dwtMin: 120000, dwtMax: 199999, potenciaKW: 2500, classe: "SUEZMAX"   },
  { dwtMin: 200000, dwtMax: 320000, potenciaKW: 2500, classe: "VLCC"      },
  { dwtMin: 320001, dwtMax: 999999, potenciaKW: 2500, classe: "ULCC"      },
];

// ── Other tanker types — same Table 17 ─────────────────────────────────────
// Shore power replaces the auxiliary engine only, so boiler rows are not used.
export type TipoNavio = "OIL" | "CHEMICAL" | "GAS";
export interface FaixaPotencia { min: number; max: number; potenciaKW: number }

// Chemical tanker, by DWT
export const TABELA_PAUX_QUIMICO: FaixaPotencia[] = [
  { min: 0,     max: 4999,   potenciaKW: 110 },
  { min: 5000,  max: 9999,   potenciaKW: 330 },
  { min: 10000, max: 19999,  potenciaKW: 330 },
  { min: 20000, max: 39999,  potenciaKW: 790 },
  { min: 40000, max: 999999, potenciaKW: 790 },
];

// Liquefied gas tanker, by cargo capacity in cubic metres (not DWT)
export const TABELA_PAUX_GAS: FaixaPotencia[] = [
  { min: 0,      max: 49999,  potenciaKW: 240 },
  { min: 50000,  max: 99999,  potenciaKW: 1700 },
  { min: 100000, max: 199999, potenciaKW: 2500 },
  { min: 200000, max: 999999, potenciaKW: 6750 },
];

// ── Emission Factors — IMO MEPC.282(70) / MEPC.391(81) ─────────────────────
export const CF_MGO = 3.206;       // tCO₂/t fuel (MGO/MDO)
export const SFC_MA = 185;         // g/kWh — Auxiliary Engine

// CO₂e factors — MEPC.391(81), GWP100 IPCC AR5
export const CF_CH4_MGO = 0.00005; // tCH₄/t fuel
export const CF_N2O_MGO = 0.00018; // tN₂O/t fuel
export const GWP_CH4 = 28;         // GWP100 IPCC AR5
export const GWP_N2O = 265;        // GWP100 IPCC AR5

// Reference carbon prices: dated starting values, to be checked against the price of the day.
// EUR: EU ETS allowance (EUA), EEX primary-market auction clearing price of 3 Dec 2026 (83.92 EUR/t).
// USD and BRL: the same EUA converted with the Banco Central do Brasil PTAX (selling) rates of 3 Dec 2026
// (USD 5.6065 BRL, EUR 6.0696 BRL): BRL = 83.92 × 6.0696 = 509.36; USD = 509.36 / 5.6065 = 90.85. Brazil has no carbon price of its own yet (SBCE not trading).
// Labels live in src/lib/i18n.ts; update both together.
export interface Moeda { code: "EUR" | "USD" | "BRL"; symbol: string; ref: number | null }
export const MOEDAS: Moeda[] = [
  { code: "EUR", symbol: "€",  ref: 83.92 },
  { code: "USD", symbol: "$",  ref: 90.85 },
  { code: "BRL", symbol: "R$", ref: 509.36 },
];

// Cargo types for liquid bulk
export const CARGAS_GRANEL_LIQUIDO = [
  "DIESEL",
  "PETROL",
  "LPG",
  "ALCOHOL / ETHANOL",
  "VEGETABLE OILS",
  "CAUSTIC SODA",
  "NAPHTHA",
  "KEROSENE",
  "FUEL OIL",
  "CRUDE OIL",
  "OTHER",
];

// ── Power lookup functions ───────────────────────────────────────────────────
// Picks the last band whose lower bound is <= DWT, so values between bands
// (e.g. 35,000.5 or 59,999.5) never fall through to the 250 kW default.
function getFaixa(dwt: number): FaixaDWT {
  let escolhida = TABELA_PAUX_GL[0];
  for (const p of TABELA_PAUX_GL) if (dwt >= p.dwtMin) escolhida = p;
  return escolhida;
}

function potenciaPorFaixa(tabela: FaixaPotencia[], tamanho: number): number {
  let kw = tabela[0].potenciaKW;
  for (const f of tabela) if (tamanho >= f.min) kw = f.potenciaKW;
  return kw;
}

// tamanho = DWT for oil and chemical tankers, cargo capacity (m³) for gas tankers
export function getPotenciaMotorAux(tamanho: number, tipo: TipoNavio = "OIL"): number {
  if (tipo === "CHEMICAL") return potenciaPorFaixa(TABELA_PAUX_QUIMICO, tamanho);
  if (tipo === "GAS") return potenciaPorFaixa(TABELA_PAUX_GAS, tamanho);
  return getFaixa(tamanho).potenciaKW;
}

export function getClasse(dwt: number): ClasseNavio {
  return getFaixa(dwt).classe;
}

// Cargoes normally carried by chemical tankers rather than oil tankers
export const CARGAS_QUIMICAS = ["ALCOHOL / ETHANOL", "VEGETABLE OILS", "CAUSTIC SODA"];
// Cargoes carried by liquefied gas tankers
export const CARGAS_GAS = ["LPG"];

// Tanker type implied by the cargo; oil tanker when no cargo is chosen
export function tipoPorCarga(carga: string): TipoNavio {
  if (CARGAS_GAS.includes(carga)) return "GAS";
  if (CARGAS_QUIMICAS.includes(carga)) return "CHEMICAL";
  return "OIL";
}

// Reads numbers typed as "1234.56", "1,234.56" or "1.234,56"
export function lerNumero(texto: string): number {
  const s = (texto || "").trim().replace(/\s/g, "");
  if (!s) return NaN;
  const ultimaVirgula = s.lastIndexOf(","), ultimoPonto = s.lastIndexOf(".");
  let normal = s;
  if (ultimaVirgula > ultimoPonto) normal = s.replace(/\./g, "").replace(",", ".");
  else normal = s.replace(/,/g, "");
  return parseFloat(normal);
}

// ── Result interfaces ────────────────────────────────────────────────────────
export interface ResultadoOPS {
  potenciaKW: number;
  tempoHoras: number;
  energiaKWh: number;
  combustivelMgoT: number;
  co2MgoT: number;
  co2eT: number; // CO₂e = CO₂ + 28×CH₄ + 265×N₂O (MEPC.391(81))
  classe: ClasseNavio;
  tipo: TipoNavio;
}

// Shore power (OPS): the same energy drawn from the grid instead of the auxiliary engine
export interface ResultadoRede {
  redeT: number;       // CO₂ emitted by the grid to supply the energy
  evitadoT: number;    // net avoided = auxiliary engine CO₂ − grid CO₂
  reducaoPct: number;  // net avoided as a share of auxiliary engine CO₂
}

// fatorRede in tCO₂ per MWh. Assumes the ship draws from shore the same energy
// the auxiliary engine would have produced (conversion losses not included).
export function calcularOps(energiaKWh: number, co2T: number, fatorRede: number): ResultadoRede {
  const redeT = (energiaKWh / 1000) * fatorRede;
  const evitadoT = co2T - redeT;
  return { redeT, evitadoT, reducaoPct: co2T > 0 ? (evitadoT / co2T) * 100 : 0 };
}

// ── Calculation function ─────────────────────────────────────────────────────
export function calcularEmissoes(
  dwt: number,
  tempoAtracadoH: number, // Auxiliary Engine — hours berthed
  tipo: TipoNavio = "OIL", // for "GAS", dwt is the cargo capacity in m³
): ResultadoOPS {
  const potenciaKW    = getPotenciaMotorAux(dwt, tipo);
  const energiaKWh    = potenciaKW * tempoAtracadoH;
  const combustivelMgoT = (energiaKWh * SFC_MA) / 1_000_000;
  const co2MgoT       = combustivelMgoT * CF_MGO;

  // CO₂e — MEPC.391(81), GWP100 IPCC AR5
  const ch4T  = combustivelMgoT * CF_CH4_MGO;
  const n2oT  = combustivelMgoT * CF_N2O_MGO;
  const co2eT = co2MgoT + GWP_CH4 * ch4T + GWP_N2O * n2oT;

  return {
    potenciaKW,
    tempoHoras: tempoAtracadoH,
    energiaKWh,
    combustivelMgoT,
    co2MgoT,
    co2eT,
    classe: getClasse(dwt),
    tipo,
  };
}

// ── Formatting utilities ─────────────────────────────────────────────────────
export function formatarNumero(valor: number, casas = 2, locale = "en-GB"): string {
  return valor.toLocaleString(locale, {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
}

export function formatarCO2(valorT: number, locale = "en-GB"): string {
  if (valorT >= 1000) return `${formatarNumero(valorT / 1000, 3, locale)} kt`;
  return `${formatarNumero(valorT, 4, locale)} t`;
}

export function calcularTempoHoras(dataInicio: string, dataFim: string): number {
  const inicio = new Date(dataInicio);
  const fim    = new Date(dataFim);
  return (fim.getTime() - inicio.getTime()) / (1000 * 60 * 60);
}

export function formatarTempo(horas: number): string {
  // Round to whole minutes first, so 23.999 h reads "1d 0h 0min" and never "23h 60min"
  const totalMin = Math.round(horas * 60);
  const h    = Math.floor(totalMin / 60);
  const m    = totalMin % 60;
  const dias = Math.floor(h / 24);
  const hr   = h % 24;
  if (dias > 0) return `${dias}d ${hr}h ${m}min`;
  if (h === 0)  return `${m}min`;
  if (m === 0)  return `${h}h`;
  return `${h}h ${m}min`;
}
