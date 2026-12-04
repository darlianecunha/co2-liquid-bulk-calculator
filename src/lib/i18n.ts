// ============================================================
// DecarbPort — regions (Brasil / Europe) and interface texts
// The calculation engine is shared; only language, number format,
// default currency, example and regulatory context change.
// ============================================================

export type Regiao = "br" | "eu";

export interface ConfigRegiao {
  path: string;
  lang: string;
  locale: string;
  tab: string;
  moeda: "EUR" | "USD" | "BRL";
  // Grid emission factor for shore power: display unit, divisor to tCO₂/MWh, default value
  rede: { unidade: string; divisor: number; padrao: string };
  exemplo: { nome: string; imo: string; dwt: string; horas: string; carga: string };
}

export const REGIOES: Record<Regiao, ConfigRegiao> = {
  eu: {
    path: "/eu", lang: "en-GB", locale: "en-GB", tab: "Europe", moeda: "EUR",
    rede: { unidade: "gCO₂e/kWh", divisor: 1000, padrao: "178" },
    exemplo: { nome: "EXAMPLE AFRAMAX", imo: "9000000", dwt: "105000", horas: "36", carga: "CRUDE OIL" },
  },
  br: {
    path: "/br", lang: "pt-BR", locale: "pt-BR", tab: "Brasil", moeda: "BRL",
    rede: { unidade: "tCO₂/MWh", divisor: 1, padrao: "0,0461" },
    exemplo: { nome: "EXEMPLO HANDYMAX", imo: "9000000", dwt: "45000", horas: "30", carga: "DIESEL" },
  },
};

// Region from the URL (/br, /eu). Europe is the primary audience, so it is the default.
export function detectarRegiao(): Regiao {
  const p = window.location.pathname.toLowerCase();
  return p.startsWith("/br") ? "br" : "eu";
}

const LINKS = {
  maritimeco2: "https://doi.org/10.5281/zenodo.20708090",
  portData: "https://www.brazilportdata.com",
  cstp: "https://doi.org/10.1016/j.cstp.2026.102005",
  site: "https://ribeirocunha.com",
  portcall: "https://portcall-co2.vercel.app/",
  euEts: "https://climate.ec.europa.eu/eu-action/transport-decarbonisation/reducing-emissions-shipping-sector/faq-maritime-transport-eu-emissions-trading-system-ets_en",
  fuelEu: "https://eur-lex.europa.eu/eli/reg/2023/1805/oj",
  afir: "https://eur-lex.europa.eu/eli/reg/2023/1804/oj",
  sbce: "https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l15042.htm",
  antaq: "https://www.gov.br/antaq/pt-br",
  sin: "https://www.gov.br/mcti/pt-br/acompanhe-o-mcti/sirene/dados-e-ferramentas/fatores-de-emissao",
  eea: "https://www.eea.europa.eu/en/analysis/indicators/greenhouse-gas-emission-intensity-of-1",
};

interface Cartao { title: string; text: string; link?: { href: string; label: string } }

const eu = {
  meta: {
    title: "DecarbPort · Port-call CO₂ emissions",
    description: "DecarbPort: activity-based CO₂ emissions accounting for ships in port. Calculator for tankers at berth with IMO GHG Study 2020 factors; open library maritimeco2.",
  },
  tabsLabel: "Audience",
  landing: {
    h1: "Port-call emissions accounting",
    intro: "Activity-based CO₂ estimates for ships in port, by operating phase, with IMO emission factors. Built from harmonised inventories of 30,972 port calls at three Brazilian ports (Itaguaí, Itaqui and Paranaguá, 2019 to 2025), now being extended to European ports.",
    btnCalc: "Open the calculator",
    btnMethod: "Method and sources",
    cards: [
      { title: "Method per port call", text: "Time in each phase (anchorage, manoeuvring, berthing) × engine power × load factor × emission factor. This page covers the at-berth phase for tankers; the library covers all three." },
      { title: "Validated on real data", text: "Inventories for the ports of Itaqui and Paranaguá, 2019 to 2025, reconciled with port authority berthing records. At-berth study of 6,029 calls at Porto do Itaqui published in Case Studies on Transport Policy (2026).", link: { href: LINKS.portData, label: "Brazil Port Data" } },
      { title: "Open code and data", text: "Python library maritimeco2 (Zenodo DOI) and the consolidated ANTAQ port statistics dataset (ODbL). Everything on this page can be reproduced.", link: { href: LINKS.maritimeco2, label: "maritimeco2 on Zenodo" } },
    ] as Cartao[],
    refNote: "Reference figures below are from the Fourth IMO GHG Study (2020) and MEPC.282(70) / MEPC.391(81).",
  },
  calc: {
    title: "Calculator: tankers at berth",
    subtitle: "Tankers (liquid bulk) only · auxiliary engine CO₂ at berth and what shore power would avoid",
    loadExample: "Load example (Aframax, 36 h)",
    clear: "Clear",
    legendVessel: "Vessel identification",
    vesselName: "Vessel name",
    vesselPlaceholder: "e.g. ATLANTIC LADY",
    imo: "IMO number",
    dwt: "DWT (t)",
    dwtError: "Please enter the DWT",
    cargoType: "Cargo type",
    selectCargo: "Select cargo type",
    capacity: "Capacity (m³)",
    typeLabel: "Vessel type",
    typeHint: "The type is suggested by the cargo and can be changed. Petroleum products travel on both oil tankers and chemical/products tankers, which have different auxiliary power.",
    types: { OIL: "Oil tanker", CHEMICAL: "Chemical tanker", GAS: "Liquefied gas tanker" } as Record<string, string>,
    gasNote: "For gas tankers the IMO power bands use cargo capacity in cubic metres, not DWT.",
    classLabel: "Class:",
    auxEngine: "Aux. engine",
    legendCarbon: "Carbon price (reference)",
    currency: "Currency",
    price: "Price",
    refLabels: {
      EUR: "EU ETS allowance (EUA), EEX auction clearing price of 3 Dec 2026",
      USD: "EUA of 3 Dec 2026 converted to US dollars (PTAX of 3 Dec 2026)",
      BRL: "EUA of 3 Dec 2026 converted to reais (PTAX of 3 Dec 2026). Brazil has no carbon price of its own yet.",
    } as Record<string, string>,
    refNote: "Reference value. Prices move every day: check the price of the day before using the result.",
    noRef: "No reference price: the Brazilian regulated market (SBCE) is not yet trading. Enter a value to price the emissions.",
    blockTitle: "Auxiliary engine at berth",
    blockDesc: "Fuel burnt by the auxiliary engines during the whole stay at berth. These are the on-board emissions that onshore power supply (OPS) is meant to replace.",
    berthing: "Berthing date/time",
    unberthing: "Unberthing date/time",
    hoursDirect: "or hours at berth (overrides the dates)",
    hoursPlaceholder: "e.g. 36",
    hoursNote: "Dates are read in your browser's local time; only the duration is used.",
    datesReversed: "Unberthing must be after berthing.",
    timeAtBerth: "Time at berth:",
    co2Sub: "tonnes, MGO",
    co2eSub: "tCO₂eq · GWP100",
    carbonValue: "Carbon value",
    enterPrice: "enter a price above",
    fuel: "Fuel (MGO)",
    energy: "Energy",
    co2eNote: "CO₂ + 28×CH₄ + 265×N₂O, GWP100 IPCC AR5 (MEPC.391(81))",
    scopeTitle: "Scope.",
    scopeNote: "This is the share of at-berth emissions that shore power can replace: the auxiliary engine. The boiler is left out because shore power does not replace it; it keeps burning fuel for cargo heating. Manoeuvring and anchorage are also outside this figure, so total emissions of the call are higher.",
    opsTitle: "Shore power (OPS): net avoided emissions",
    gridLabel: "Grid emission factor",
    gridRef: "Default: EU-27 average in 2025 (178 gCO₂e/kWh, EEA). Countries differ widely: replace it with the value for the country of the port.",
    gridLink: "EEA: emission intensity of electricity",
    gridHref: LINKS.eea,
    gridEmpty: "Enter the grid emission factor to see the net effect of shore power.",
    opsGrid: "Grid emissions",
    opsNet: "Net avoided",
    opsCut: "Reduction",
    opsNote: "Same energy supplied from shore instead of the auxiliary engine; conversion losses not included.",
  },
  cargas: {} as Record<string, string>,
  context: {
    title: "What this means in Europe",
    cards: [
      { title: "EU ETS for shipping", text: "Since 2024 the EU ETS covers cargo and passenger ships of 5,000 GT and above. Emissions at berth in EU ports count at 100%. Allowances are due for 40% of 2024 emissions, 70% of 2025 emissions and all emissions from 2026; CH₄ and N₂O are included from 2026.", link: { href: LINKS.euEts, label: "European Commission FAQ" } },
      { title: "FuelEU Maritime", text: "From 1 January 2030, container and passenger ships above 5,000 GT must use onshore power at berth in TEN-T ports, and from 2035 in any EU port where it is available. Tankers are outside this obligation, so their at-berth emissions remain priced through the EU ETS.", link: { href: LINKS.fuelEu, label: "Regulation (EU) 2023/1805" } },
      { title: "Shore power in ports (AFIR)", text: "TEN-T maritime ports must provide shore-side electricity for container and passenger ships by the end of 2029. The at-berth figure above indicates the demand a berth would need to serve.", link: { href: LINKS.afir, label: "Regulation (EU) 2023/1804" } },
    ] as Cartao[],
    disclaimer: "Summary for orientation only; check the legal texts before taking compliance decisions.",
  },
  method: {
    title: "Method and sources",
    intro: "The calculator applies the activity-based method of the Fourth IMO GHG Study to the at-berth phase of a tanker call:",
    fEnergy: "Energy (kWh)", fEnergyR: "P_aux (kW) × hours at berth",
    fFuel: "Fuel (t)", fFuelR: "Energy × SFC",
    fCo2R: "Fuel × CF_CO₂", fCo2Unit: "t CO₂ per t MGO/MDO",
    pauxNote: "P_aux is the auxiliary engine power at berth for oil tankers by deadweight band, taken from Table 17 of the Fourth IMO GHG Study (2020). The vessel class is assigned from the same band.",
    thBand: "DWT band (t)", thClass: "Class", thPaux: "P_aux at berth (kW)",
    scopeTitle: "Scope.",
    pauxOther: "Chemical and liquefied gas tankers use their own rows of the same table. The cargo suggests the type (LPG: gas tanker; caustic soda, ethanol and vegetable oils: chemical tanker; oil tanker otherwise) and the user can change it, since petroleum products are carried by both oil tankers and chemical/products tankers.",
    thChem: "Chemical tanker: DWT band (t)", thGas: "Liquefied gas tanker: capacity (m³)",
    fGrid: "Grid CO₂ (t)", fGridR: "Energy (MWh) × grid emission factor",
    fNet: "Net avoided (t)", fNetR: "CO₂ − Grid CO₂",
    opsTitle: "Shore power.",
    ops: "Net avoided emissions assume the ship draws from shore the same energy the auxiliary engine would have produced, without conversion losses. The default grid factor is the EU-27 average for 2025 published by the EEA (178 gCO₂e/kWh; 183 in 2024); national values differ widely across Europe, so the field can be changed.",
    scope: "Auxiliary engine at berth only, which is the load shore power replaces. Boilers (cargo heating, tank cleaning, inert gas) are left out because shore power does not replace them. Manoeuvring and waiting at anchorage are not included either, so total in-port emissions of a tanker are higher. The maritimeco2 library covers the three phases.",
    priceTitle: "Carbon price.",
    price: "The reference value is the EU ETS allowance (EUA) auction clearing price on EEX of 3 December 2026 (EUR 83.92 per tonne), converted to dollars and reais with the Banco Central do Brasil PTAX selling rates of 3 December 2026 (EUR 1 = R$ 6.0696; US$ 1 = R$ 5.6065). It is a starting point, not a live quote: check the price of the day and replace it.",
    sources: "Sources",
    src1: "Auxiliary engine power and load by ship type and size; specific fuel consumption.",
    src2a: "IMO MEPC.282(70) (and the 2018 update MEPC.308(73)). Carbon conversion factors (CF) by fuel type (MGO/MDO:",
    src2b: "t CO₂ per t fuel).",
    src3: "IMO MEPC.391(81). 2024 Guidelines on life cycle GHG intensity of marine fuels; CH₄ and N₂O factors and GWP100 (IPCC AR5).",
    citeTitle: "How to cite",
    citeIntro: "If you use this calculator or its results, please cite the tool and the study behind it:",
    citeTool: "DecarbPort: port-call CO₂ emissions calculator",
    citeSoftware: "Software",
  },
  footer: {
    credit: "Developed by Darliane Ribeiro Cunha",
    note: "This calculator covers tankers at berth only. For other ship types and a CO₂ inventory of every call at your port, use",
    copyright: "© 2026 Darliane Ribeiro Cunha. All rights reserved. Power and emission reference values are from the IMO Fourth GHG Study 2020 and MEPC resolutions.",
  },
};

export type Textos = typeof eu;

const br: Textos = {
  meta: {
    title: "DecarbPort · Emissões de CO₂ por escala portuária",
    description: "DecarbPort: contabilização de emissões de CO₂ de navios no porto pelo método de atividade. Calculadora para navios-tanque atracados com fatores do IMO GHG Study 2020; biblioteca aberta maritimeco2.",
  },
  tabsLabel: "Público",
  landing: {
    h1: "Contabilização de emissões por escala portuária",
    intro: "Estimativas de CO₂ pelo método de atividade para navios no porto, por fase operacional, com fatores de emissão da IMO. Construído a partir de inventários harmonizados de 30.972 escalas em três portos brasileiros (Itaguaí, Itaqui e Paranaguá, 2019 a 2025).",
    btnCalc: "Abrir a calculadora",
    btnMethod: "Método e fontes",
    cards: [
      { title: "Método por escala", text: "Tempo em cada fase (fundeio, manobra, atracação) × potência do motor × fator de carga × fator de emissão. Esta página cobre a fase atracada de navios-tanque; a biblioteca cobre as três." },
      { title: "Validado com dados reais", text: "Inventários dos portos do Itaqui e de Paranaguá, 2019 a 2025, conciliados com os registros de atracação das autoridades portuárias. Estudo de 6.029 escalas atracadas no Porto do Itaqui publicado na Case Studies on Transport Policy (2026).", link: { href: LINKS.portData, label: "Brazil Port Data" } },
      { title: "Código e dados abertos", text: "Biblioteca Python maritimeco2 (DOI no Zenodo) e base consolidada de estatísticas portuárias da ANTAQ (ODbL). Tudo nesta página pode ser reproduzido.", link: { href: LINKS.maritimeco2, label: "maritimeco2 no Zenodo" } },
    ],
    refNote: "Os valores de referência abaixo vêm do Fourth IMO GHG Study (2020) e das resoluções MEPC.282(70) / MEPC.391(81).",
  },
  calc: {
    title: "Calculadora: navios-tanque atracados",
    subtitle: "Somente navios-tanque (granel líquido) · CO₂ do motor auxiliar no berço e o que a energia de terra evitaria",
    loadExample: "Carregar exemplo (Handymax, 30 h)",
    clear: "Limpar",
    legendVessel: "Identificação do navio",
    vesselName: "Nome do navio",
    vesselPlaceholder: "ex.: ATLANTIC LADY",
    imo: "Número IMO",
    dwt: "TPB / DWT (t)",
    dwtError: "Informe o porte bruto (DWT)",
    cargoType: "Tipo de carga",
    selectCargo: "Selecione o tipo de carga",
    capacity: "Capacidade (m³)",
    typeLabel: "Tipo de navio",
    typeHint: "O tipo é sugerido pela carga e pode ser alterado. Derivados de petróleo viajam tanto em petroleiros quanto em navios químicos/de produtos, que têm potência auxiliar diferente.",
    types: { OIL: "Petroleiro", CHEMICAL: "Navio químico", GAS: "Navio gaseiro" },
    gasNote: "Para gaseiros, as faixas de potência da IMO usam a capacidade de carga em metros cúbicos, não o DWT.",
    classLabel: "Classe:",
    auxEngine: "Motor aux.",
    legendCarbon: "Preço do carbono (referência)",
    currency: "Moeda",
    price: "Preço",
    refLabels: {
      EUR: "Permissão do EU ETS (EUA), preço de leilão da EEX em 03/12/2026",
      USD: "EUA de 03/12/2026 convertida em dólar (PTAX de 03/12/2026)",
      BRL: "EUA de 03/12/2026 convertida em reais (PTAX de 03/12/2026). O Brasil ainda não tem preço próprio: o SBCE não está em operação.",
    },
    refNote: "Valor de referência. O preço muda todo dia: confira a cotação do dia antes de usar o resultado.",
    noRef: "Sem preço de referência: o mercado regulado brasileiro (SBCE) ainda não está em operação. Informe um valor para precificar as emissões.",
    blockTitle: "Motor auxiliar no berço",
    blockDesc: "Combustível queimado pelos motores auxiliares durante toda a estadia atracada. É a emissão a bordo que a energia de terra (OPS) busca substituir.",
    berthing: "Data/hora da atracação",
    unberthing: "Data/hora da desatracação",
    hoursDirect: "ou horas atracado (substitui as datas)",
    hoursPlaceholder: "ex.: 30",
    hoursNote: "As datas são lidas no horário local do navegador; só a duração é usada.",
    datesReversed: "A desatracação deve ser posterior à atracação.",
    timeAtBerth: "Tempo atracado:",
    co2Sub: "toneladas, MGO",
    co2eSub: "tCO₂eq · GWP100",
    carbonValue: "Valor do carbono",
    enterPrice: "informe um preço acima",
    fuel: "Combustível (MGO)",
    energy: "Energia",
    co2eNote: "CO₂ + 28×CH₄ + 265×N₂O, GWP100 IPCC AR5 (MEPC.391(81))",
    scopeTitle: "Escopo.",
    scopeNote: "Esta é a parcela da emissão no berço que a energia de terra consegue substituir: o motor auxiliar. A caldeira fica fora porque a energia de terra não a substitui; ela segue queimando combustível para aquecer a carga. Manobra e fundeio também ficam fora, então a emissão total da escala é maior.",
    opsTitle: "Energia de terra (OPS): emissão evitada líquida",
    gridLabel: "Fator de emissão da rede",
    gridRef: "Padrão: fator médio anual do SIN em 2025 (0,0461 tCO₂/MWh). Atualize com o valor do ano de interesse.",
    gridLink: "MCTI: fatores de emissão do SIN",
    gridHref: LINKS.sin,
    gridEmpty: "Informe o fator de emissão da rede para ver o efeito líquido da energia de terra.",
    opsGrid: "Emissão da rede",
    opsNet: "Evitado líquido",
    opsCut: "Redução",
    opsNote: "Mesma energia fornecida por terra no lugar do motor auxiliar; perdas de conversão não incluídas.",
  },
  cargas: {
    "DIESEL": "DIESEL",
    "PETROL": "GASOLINA",
    "LPG": "GLP",
    "ALCOHOL / ETHANOL": "ÁLCOOL / ETANOL",
    "VEGETABLE OILS": "ÓLEOS VEGETAIS",
    "CAUSTIC SODA": "SODA CÁUSTICA",
    "NAPHTHA": "NAFTA",
    "KEROSENE": "QUEROSENE",
    "FUEL OIL": "ÓLEO COMBUSTÍVEL",
    "CRUDE OIL": "PETRÓLEO BRUTO",
    "OTHER": "OUTROS",
  },
  context: {
    title: "O que isso significa no Brasil",
    cards: [
      { title: "Mercado regulado (SBCE)", text: "A Lei 15.042/2024 criou o Sistema Brasileiro de Comércio de Emissões. Operadores com mais de 10 mil tCO₂e por ano devem relatar suas emissões e, acima de 25 mil tCO₂e por ano, conciliá-las. O sistema está em implantação por fases e ainda não há preço de mercado.", link: { href: LINKS.sbce, label: "Lei 15.042/2024" } },
      { title: "Gestão ambiental portuária", text: "A ANTAQ acompanha a gestão ambiental dos portos brasileiros pelo Índice de Desempenho Ambiental (IDA). Inventários por escala dão base quantitativa para metas e planos de descarbonização do porto.", link: { href: LINKS.antaq, label: "ANTAQ" } },
      { title: "Evidência em portos brasileiros", text: "O estudo de 6.029 escalas no Porto do Itaqui mediu as emissões no berço, seus determinantes e o potencial da energia de terra (OPS) em um porto multicargas com predomínio de granéis.", link: { href: LINKS.cstp, label: "Case Studies on Transport Policy (2026)" } },
    ],
    disclaimer: "Resumo para orientação; consulte os textos legais antes de decisões de conformidade.",
  },
  method: {
    title: "Método e fontes",
    intro: "A calculadora aplica o método de atividade do Fourth IMO GHG Study à fase atracada da escala de um navio-tanque:",
    fEnergy: "Energia (kWh)", fEnergyR: "P_aux (kW) × horas atracado",
    fFuel: "Combustível (t)", fFuelR: "Energia × SFC",
    fCo2R: "Combustível × CF_CO₂", fCo2Unit: "t CO₂ por t de MGO/MDO",
    pauxNote: "P_aux é a potência do motor auxiliar no berço para petroleiros por faixa de porte bruto, conforme a Tabela 17 do Fourth IMO GHG Study (2020). A classe do navio é atribuída pela mesma faixa.",
    thBand: "Faixa de DWT (t)", thClass: "Classe", thPaux: "P_aux no berço (kW)",
    scopeTitle: "Escopo.",
    pauxOther: "Navios químicos e gaseiros usam suas próprias linhas da mesma tabela. A carga sugere o tipo (GLP: gaseiro; soda cáustica, etanol e óleos vegetais: navio químico; petroleiro nos demais casos) e o usuário pode alterá-lo, já que derivados de petróleo são transportados tanto por petroleiros quanto por navios químicos/de produtos.",
    thChem: "Navio químico: faixa de DWT (t)", thGas: "Navio gaseiro: capacidade (m³)",
    fGrid: "CO₂ da rede (t)", fGridR: "Energia (MWh) × fator de emissão da rede",
    fNet: "Evitado líquido (t)", fNetR: "CO₂ − CO₂ da rede",
    opsTitle: "Energia de terra.",
    ops: "A emissão evitada líquida supõe que o navio recebe de terra a mesma energia que o motor auxiliar produziria, sem perdas de conversão. O padrão é o fator médio anual do SIN em 2025, publicado pelo MCTI; o campo pode ser alterado.",
    scope: "Apenas motor auxiliar no berço, que é a carga substituída pela energia de terra. Caldeiras (aquecimento de carga, limpeza de tanques, gás inerte) ficam fora porque a energia de terra não as substitui. Manobra e espera no fundeio também não entram, então a emissão total de um navio-tanque no porto é maior. A biblioteca maritimeco2 cobre as três fases.",
    priceTitle: "Preço do carbono.",
    price: "O valor de referência é o preço de leilão da permissão do EU ETS (EUA) na EEX em 03/12/2026 (EUR 83,92 por tonelada), convertido em dólar e em reais pelo PTAX de venda do Banco Central de 03/12/2026 (EUR 1 = R$ 6,0696; US$ 1 = R$ 5,6065). É um ponto de partida, não uma cotação ao vivo: confira o preço do dia e substitua. O valor em reais é o preço europeu convertido, porque o SBCE ainda não tem mercado em operação.",
    sources: "Fontes",
    src1: "Potência e carga do motor auxiliar por tipo e porte de navio; consumo específico de combustível.",
    src2a: "IMO MEPC.282(70) (e a atualização de 2018, MEPC.308(73)). Fatores de conversão de carbono (CF) por combustível (MGO/MDO:",
    src2b: "t CO₂ por t de combustível).",
    src3: "IMO MEPC.391(81). Diretrizes de 2024 sobre intensidade de GEE no ciclo de vida de combustíveis marítimos; fatores de CH₄ e N₂O e GWP100 (IPCC AR5).",
    citeTitle: "Como citar",
    citeIntro: "Se você usar esta calculadora ou seus resultados, cite a ferramenta e o estudo que a sustenta:",
    citeTool: "DecarbPort: calculadora de emissões de CO₂ por escala portuária",
    citeSoftware: "Software",
  },
  footer: {
    credit: "Desenvolvido por Darliane Ribeiro Cunha",
    note: "Esta calculadora cobre apenas navios-tanque atracados. Para outros tipos de navio e o inventário de CO₂ de todas as escalas do seu porto, use",
    copyright: "© 2026 Darliane Ribeiro Cunha. Todos os direitos reservados. Os valores de referência de potência e emissão são do Fourth IMO GHG Study 2020 e das resoluções MEPC.",
  },
};

export const TEXTOS: Record<Regiao, Textos> = { br, eu };
export { LINKS };
