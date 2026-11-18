import { useEffect, useState } from "react";
import CalculadoraGranelLiquido from "./components/CalculadoraGranelLiquido";
import Context from "./components/Context";
import Landing from "./components/Landing";
import Method from "./components/Method";
import RegionTabs from "./components/RegionTabs";
import SiteFooter from "./components/SiteFooter";
import { detectarRegiao, REGIOES, Regiao, TEXTOS } from "./lib/i18n";

export default function App() {
  const [regiao, setRegiao] = useState<Regiao>(detectarRegiao);
  const t = TEXTOS[regiao];
  const cfg = REGIOES[regiao];

  // Keep the URL (/br or /eu), page language and title in step with the tab
  useEffect(() => {
    if (window.location.pathname !== cfg.path) {
      window.history.replaceState(null, "", cfg.path + window.location.hash);
    }
    document.documentElement.lang = cfg.lang;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", t.meta.description);
    // Canonical and og:url follow the active version (/eu or /br) for search engines
    const url = "https://www.decarbport.com" + cfg.path;
    let canon = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canon) {
      canon = document.createElement("link");
      canon.rel = "canonical";
      document.head.appendChild(canon);
    }
    canon.href = url;
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", url);
  }, [regiao]);

  useEffect(() => {
    const voltar = () => setRegiao(detectarRegiao());
    window.addEventListener("popstate", voltar);
    return () => window.removeEventListener("popstate", voltar);
  }, []);

  function trocar(r: Regiao) {
    if (r === regiao) return;
    window.history.pushState(null, "", REGIOES[r].path);
    setRegiao(r);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      <RegionTabs regiao={regiao} onChange={trocar} label={t.tabsLabel} />
      <Landing t={t} />
      <div id="calculator" className="scroll-mt-16">
        <CalculadoraGranelLiquido t={t} regiao={regiao} />
      </div>
      <Context t={t} />
      <Method t={t} locale={cfg.locale} />
      <SiteFooter t={t} />
    </div>
  );
}
