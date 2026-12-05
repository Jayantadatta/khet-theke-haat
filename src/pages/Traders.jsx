import { useCallback, useState } from "react";
import { BadgeCheck, AlertTriangle, MapPin, Clock, Flag, ShoppingBag, HandCoins } from "lucide-react";
import { useLang, num, label, shortDate } from "../i18n";
import { traders, marketById, cropById, today } from "../data";
import { useApp } from "../state";
import { AiBadge, CropIcon, PageTitle, ROLE_COLOR, ROLE_ICON, Toast } from "../components/ui";
import { useTx } from "../components/kit";

const TX = {
  bn: {
    report: "রিপোর্ট করুন",
    reported: "অভিযোগ নেওয়া হয়েছে (ডেমো)",
    reportedNote: "পূর্ণ সংস্করণে বাজার মনিটরিং দল যাচাই করবে।",
    history: (c) => `৬ সপ্তাহের দাম: ${c}`,
    mine: "এই ব্যবসায়ী",
    avg: "বাজার গড়",
    recentT: "সাম্প্রতিক দাম রিপোর্ট",
    recentSub: "কে, কিনেছেন না বেচেছেন, কত দামে, কোথায়, কখন",
    bought: "কিনেছেন",
    sold: "বেচেছেন",
    you: "আপনি",
  },
  en: {
    report: "Report",
    reported: "Complaint received (demo)",
    reportedNote: "In the full version the market monitoring team will check it.",
    history: (c) => `6-week prices: ${c}`,
    mine: "This trader",
    avg: "Market average",
    recentT: "Recent price reports",
    recentSub: "Who, bought or sold, at what price, where and when",
    bought: "bought",
    sold: "sold",
    you: "You",
  },
};

/** Two-line sparkline: the trader's price against the market average (literal mock values). */
function History({ data }) {
  const all = data.flatMap((d) => [d.mine, d.avg]);
  const lo = Math.min(...all) - 3;
  const hi = Math.max(...all) + 3;
  const W = 240;
  const H = 56;
  const pt = (v, i) => `${(i / (data.length - 1)) * W},${H - ((v - lo) / (hi - lo)) * H}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-14 w-full" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={data.map((d, i) => pt(d.avg, i)).join(" ")} fill="none" stroke="#50564f" strokeWidth="2" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
      <polyline points={data.map((d, i) => pt(d.mine, i)).join(" ")} fill="none" stroke="#1f5fa8" strokeWidth="3" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const trustColor = (v) => (v >= 80 ? "var(--color-fair)" : v >= 50 ? "#b8560f" : "var(--color-jump)");

export default function Traders() {
  const { t, lang } = useLang();
  const x = useTx(TX);
  const app = useApp();
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);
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
                    <span className="inline-flex items-center gap-1">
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
              <div className="mt-3 rounded-lg bg-ground px-3 py-2">
                <p className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-muted">
                  <span>{x.history(label(cropById(tr.historyCrop), lang))}</span>
                  <span className="flex gap-3">
                    <span className="flex items-center gap-1.5">
                      <span className="h-[3px] w-4 rounded bg-tarp-600" aria-hidden="true" /> {x.mine}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-4 border-t-2 border-dashed border-muted" aria-hidden="true" /> {x.avg}
                    </span>
                  </span>
                </p>
                <History data={tr.history} />
              </div>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                {tr.verified ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-fair-50 px-2 py-1 font-semibold text-fair">
                    <BadgeCheck size={16} aria-hidden="true" /> {t.traders.verified}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-muted px-2 py-1 font-semibold text-muted">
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
                <button
                  type="button"
                  onClick={() => setToast({ message: x.reported, note: x.reportedNote })}
                  className="flex min-h-10 items-center gap-2 rounded-lg bg-sheet px-3 font-semibold text-jump ring-1 ring-hair hover:ring-jump"
                >
                  <Flag size={15} aria-hidden="true" /> {x.report}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <section id="reports" className="mt-8 scroll-mt-24" aria-labelledby="recent-t">
        <h2 id="recent-t" className="font-display text-2xl font-extrabold">{x.recentT}</h2>
        <p className="text-sm text-muted">{x.recentSub}</p>
        <ul className="mt-3 divide-y divide-hair rounded-xl bg-sheet shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
          {app.reports.map((r, i) => {
            const Icon = ROLE_ICON[r.role];
            const crop = cropById(r.crop);
            return (
              <li key={i} className={`flex items-center gap-3 px-4 py-3 ${r.mine ? "bg-fair-50" : ""}`}>
                <span className="grid size-10 shrink-0 place-items-center rounded-lg text-white" style={{ background: ROLE_COLOR[r.role] }}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-1.5 font-semibold leading-tight">
                    {r.mine ? `${x.you} (${t.roles[r.role]})` : t.roles[r.role]}
                    <span className={`inline-flex items-center gap-1.5 text-sm ${r.action === "bought" ? "text-tarp-700" : "text-farmer"}`}>
                      {r.action === "bought" ? <ShoppingBag size={14} aria-hidden="true" /> : <HandCoins size={14} aria-hidden="true" />}
                      {r.action === "bought" ? x.bought : x.sold}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5 truncate text-sm text-muted">
                    <CropIcon id={r.crop} size={16} /> {label(crop, lang)} · {label(marketById(r.market), lang).split(",")[0]} ·{" "}
                    {r.date === today ? "" : `${shortDate(r.date, lang)} `}
                    {num(r.time, lang)}
                  </p>
                </div>
                <p className="font-display text-2xl font-extrabold">
                  ৳{num(r.price, lang)}
                  <span className="text-sm font-semibold text-muted">/{t.units[crop.unit]}</span>
                </p>
              </li>
            );
          })}
        </ul>
      </section>
      <Toast message={toast?.message} note={toast?.note} onClose={closeToast} />
    </div>
  );
}
