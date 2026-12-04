# CO₂ Emissions Calculator — Liquid Bulk Vessels

> Auxiliary-engine CO₂ at berth, and what shore power (OPS) would avoid

[![Live](https://img.shields.io/badge/status-live-success)](https://www.decarbport.com/)
[![Methodology](https://img.shields.io/badge/Methodology-IMO%20GHG%20Study%202020-blue)](https://www.imo.org)
[![Standard](https://img.shields.io/badge/Standard-MEPC.282(70)-green)](https://www.imo.org)

---

## About

This repository provides a **CO₂ emissions calculator for liquid bulk vessels (tankers) at berth**. It covers one module:

- **Auxiliary engine (OPS)**: emissions of the auxiliary engines during the full berthing period, which is the load that onshore power supply (OPS) replaces. The calculator also reports the net avoided emissions when the same energy comes from the grid.

Manoeuvring and boilers are not calculated here. Shore power does not replace boilers (cargo heating, tank cleaning, inert gas), and manoeuvring and anchorage lie outside the at-berth figure, so total in-port emissions of a tanker are higher. The [maritimeco2](https://github.com/darlianecunha/maritimeco2) library covers the three phases.

> **Note:** This tool covers liquid bulk vessels only. The complete methodology for multiple vessel types, the unit-based emissions registry system, and the port monitoring integration are part of a proprietary solution. See [Contact](#contact) for enquiries.

---

## Methodology

Calculations follow the **Fourth IMO GHG Study 2020**, with the carbon conversion factor from **IMO MEPC.282(70)** and the CH₄ and N₂O factors from **MEPC.391(81)** (see Normative References).

### General formula

```
Energy (kWh)   = Power (kW) × Time (h)
Fuel (t)       = Energy × SFC / 1,000,000
CO₂ (t)        = Fuel × Emission Factor
```

### Parameters

| Module | Power (kW) | SFC (g/kWh) | CO₂ Factor (tCO₂/t) |
|---|---|---|---|
| Auxiliary engine at berth (OPS) | IMO Table 17 by DWT | 185 | 3.206 (MGO/MDO) |

### Power by vessel class (Liquid Bulk)

**Auxiliary engine at berth, oil tankers:**

| Class | DWT | Power (kW) |
|---|---|---|
| HANDYSIZE | up to 4,999 | 250 |
| HANDYSIZE | 5,000 – 9,999 | 375 |
| HANDYSIZE | 10,000 – 19,999 | 690 |
| HANDYSIZE | 20,000 – 35,000 | 720 |
| HANDYMAX | 35,001 – 59,999 | 720 |
| PANAMAX | 60,000 – 79,999 | 620 |
| AFRAMAX | 80,000 – 119,999 | 800 |
| SUEZMAX | 120,000 – 199,999 | 2,500 |
| VLCC | 200,000 – 320,000 | 2,500 |
| ULCC | > 320,000 | 2,500 |

> Source: Fourth IMO GHG Study 2020, Table 17 (auxiliary engine power at berth, by ship type and size).

Chemical tankers (by DWT) and liquefied gas tankers (by cargo capacity in m³) use their own rows of the same table:

| Chemical tanker, DWT | Power (kW) | | Gas tanker, capacity (m³) | Power (kW) |
|---|---|---|---|---|
| up to 4,999 | 110 | | up to 49,999 | 240 |
| 5,000 – 19,999 | 330 | | 50,000 – 99,999 | 1,700 |
| 20,000 and above | 790 | | 100,000 – 199,999 | 2,500 |
| | | | 200,000 and above | 6,750 |

### CO₂ equivalent (CO₂e)

Calculated in accordance with **MEPC.391(81)**, GWP100 IPCC AR5:

```
CO₂e = CO₂ + (28 × CH₄) + (265 × N₂O)
```

For MGO: `CH₄ = 0.00005 tCH₄/t fuel` · `N₂O = 0.00018 tN₂O/t fuel`

### Shore power (OPS): net avoided emissions

```
Grid CO₂ (t)  = Energy (MWh) × grid emission factor (tCO₂/MWh)
Net avoided   = Auxiliary-engine CO₂ − Grid CO₂
```

The ship is assumed to draw from shore the same energy the auxiliary engine would have produced (conversion losses not included). Default grid factors: Brazil, 0.0461 tCO₂/MWh (annual average of the national grid, SIN, 2025, MCTI); Europe, 178 gCO₂e/kWh (EU-27 average in 2025, EEA). Both can be changed in the tool.

### Carbon price (reference)

The tool prices the emissions with a dated reference value, not a live quote: EU ETS allowance (EUA) EEX auction clearing price of 3 December 2026, EUR 83.92/t, converted with the Banco Central do Brasil PTAX selling rates of 3 December 2026 (EUR 1 = R$ 6.0696; US$ 1 = R$ 5.6065) to US$ 90.85/t and R$ 509.36/t. The values are in `MOEDAS` (`src/lib/co2-granelliquido.ts`) and in the texts of `src/lib/i18n.ts`; update both together.

---

## Tech Stack

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [React Hook Form](https://react-hook-form.com/)

---

## Installation

```bash
# Clone the repository
git clone https://github.com/darlianecunha/co2-liquid-bulk-calculator.git
cd co2-liquid-bulk-calculator

# Install dependencies
npm install

# Start in development mode
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## How to Use

1. Enter the vessel's **DWT** (Deadweight Tonnage), or the cargo capacity in m³ for a gas tanker, and the cargo type (the vessel type is suggested from the cargo and can be changed)
2. Select the **berthing and unberthing dates/times**, or enter the **hours at berth** directly
3. The calculator automatically returns:
   - Auxiliary-engine CO₂ at berth, in tonnes (MGO)
   - CO₂ equivalent (tCO₂eq) per MEPC.391(81)
   - Carbon value in EUR, USD or BRL (reference price, editable)
   - Shore power (OPS): grid CO₂ and net avoided emissions, for the grid emission factor in the field

---

## Limitations

- This calculator is designed for **liquid bulk vessels (tankers)**, using the power tables specific to this vessel category.
- Power values are **representative averages by DWT range**, as per the IMO GHG Study 2020. Actual values may vary by vessel.
- The carbon price is a dated market reference value (see Carbon price above) and does not constitute a financial quotation.
- This tool **does not replace** a certified emissions inventory or a GHG report for regulatory purposes.

---

## Normative References

- IMO (2020). *Fourth IMO GHG Study 2020 — Full Report and Annexes*. International Maritime Organization, London.
- IMO (2016). *Resolution MEPC.282(70): 2016 Guidelines for the development of a Ship Energy Efficiency Management Plan (SEEMP)*. Carbon conversion factor (CF) for MGO/MDO.
- IMO (2024). *Resolution MEPC.391(81): 2024 Guidelines on life cycle GHG intensity of marine fuels (2024 LCA Guidelines)*. CH₄ and N₂O factors.
- IPCC (2014). *Fifth Assessment Report (AR5) — GWP100 values for CH₄ and N₂O*.

---

## About

The platform and the calculator were developed by **Darliane Cunha**. The calculation follows the method published in Cunha et al. (2026), *Case Studies on Transport Policy*, 26, 102005, https://doi.org/10.1016/j.cstp.2026.102005.

This public module is part of a broader system for **unit-based emissions registration per vessel call**, which includes per-vessel tracking, integration with port operational data, and report generation for CSRD, GRI, and IMO regulatory compliance.

---

## Contact

For enquiries regarding the complete methodology, implementation in port systems, or emissions reports for regulatory purposes:

📧 **darlianerc@gmail.com**

> The complete emissions registration and monitoring system is available through specialist consultancy.

