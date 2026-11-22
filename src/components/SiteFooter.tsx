import { LINKS, Textos } from "@/lib/i18n";

export default function SiteFooter({ t }: { t: Textos }) {
  return (
    <footer className="max-w-3xl mx-auto px-4 pb-8 text-center text-xs text-slate-400 space-y-1">
      <p>{t.footer.credit}</p>
      <p className="flex flex-wrap justify-center gap-x-3 gap-y-1">
        <a className="hover:text-slate-600" target="_blank" rel="noopener" href={LINKS.site}>ribeirocunha.com</a>
        <a className="hover:text-slate-600" target="_blank" rel="noopener" href="https://github.com/darlianecunha">GitHub</a>
        <a className="hover:text-slate-600" target="_blank" rel="noopener" href="https://orcid.org/0000-0003-2548-1237">ORCID</a>
        <a className="hover:text-slate-600" target="_blank" rel="noopener" href={LINKS.maritimeco2}>maritimeco2 (Zenodo)</a>
        <a className="hover:text-slate-600" target="_blank" rel="noopener" href={LINKS.portData}>Brazil Port Data</a>
      </p>
      <p>
        {t.footer.note}{" "}
        <a className="underline hover:text-slate-600" target="_blank" rel="noopener" href={LINKS.portcall}>PortCall CO₂</a>.
      </p>
      <p className="pt-2 text-slate-500">{t.footer.copyright}</p>
    </footer>
  );
}
