import { BadgeCheck, AlertTriangle, MapPin, Clock } from "lucide-react";
import { useLang, num, label } from "../i18n";
import { traders, marketById, cropById } from "../data";
import { AiBadge, PageTitle, ROLE_COLOR, ROLE_ICON } from "../components/ui";

const trustColor = (v) => (v >= 80 ? "var(--color-fair)" : v >= 50 ? "#b8560f" : "var(--color-jump)");

export default function Traders() {
  const { t, lang } = useLang();
  // Trust scores and the flag are literal mock values; no detection runs here.
  const sorted = [...traders].sort((a, b) => Number(!!b.flag) - Number(!!a.flag) || b.trust - a.trust);

  return (
    <div>
      <PageTitle title={t.traders.title} sub={t.traders.sub}>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <AiBadge />
          <p className="text-sm text-muted">{t.traders.fictional}</p>
        </div>
      </PageTitle>

      <ul className="divide-y divide-hair rounded-xl bg-sheet shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
        {sorted.map((tr) => {
          const Icon = ROLE_ICON[tr.role];
          const flagged = !!tr.flag;
          return (
            <li key={tr.id} className={`px-4 py-4 sm:px-5 ${flagged ? "bg-jump-50" : ""}`}>
              {flagged && (
                <div className="mb-3 rounded-lg bg-jump px-3 py-2.5 text-white">
                  <p className="flex items-center gap-2 font-bold">
                    <AlertTriangle size={20} aria-hidden="true" /> {t.traders.flagTitle}
                  </p>
                  <p className="mt-0.5 text-sm">
                    {t.traders.flagBody(label(cropById(tr.flag.crop), lang), num(tr.flag.reported, lang), num(tr.flag.marketAvg, lang))}{" "}
                    {t.traders.flagZ}: {num(tr.flag.zScore, lang)}
                  </p>
                </div>
              )}
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-lg text-white" style={{ background: ROLE_COLOR[tr.role] }}>
                  <Icon size={22} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-snug">{lang === "bn" ? tr.nameBn : tr.nameEn}</p>
                  <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
                    {t.roles[tr.role]}
                    <span className="inline-flex items-center gap-0.5">
                      <MapPin size={12} aria-hidden="true" />
                      {label(marketById(tr.market), lang).split(",")[0]}
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-[34px] font-extrabold leading-none" style={{ color: trustColor(tr.trust) }}>
                    {num(tr.trust, lang)}
                  </p>
                  <p className="text-xs text-muted">{t.traders.trust}</p>
                </div>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-ground" aria-hidden="true">
                <div className="h-full rounded-full" style={{ width: `${tr.trust}%`, background: trustColor(tr.trust) }} />
              </div>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                {tr.verified ? (
                  <span className="inline-flex items-center gap-1 rounded-md bg-fair-50 px-2 py-1 font-semibold text-fair">
                    <BadgeCheck size={16} aria-hidden="true" /> {t.traders.verified}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-md border border-dashed border-muted px-2 py-1 font-semibold text-muted">
                    <Clock size={16} aria-hidden="true" /> {t.traders.notVerified}
                  </span>
                )}
                <span className="text-muted">
                  {t.traders.reports}: {num(tr.reports, lang)} {t.traders.times} ·{" "}
                  <span className={tr.markupVsAvg > 20 ? "font-bold text-jump" : ""}>
                    {tr.markupVsAvg > 0 ? "+" : tr.markupVsAvg < 0 ? "−" : ""}
                    {num(Math.abs(tr.markupVsAvg), lang)}% {t.traders.vsAvg}
                  </span>
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
