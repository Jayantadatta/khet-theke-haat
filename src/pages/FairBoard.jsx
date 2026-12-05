import { useCallback, useState } from "react";
import { Link } from "react-router";
import { Landmark, FileSpreadsheet } from "lucide-react";
import { useApp } from "../state";
import { Locked, PremiumTag, useTx } from "../components/kit";
import { Toast } from "../components/ui";

const TX = {
  bn: {
    detail: "বিস্তারিত দৃশ্য",
    detailSub: "সবজির তালিকা সবার জন্য ফ্রি; বাকি পণ্যের বিস্তারিত প্রিমিয়াম / B2B",
    export: "ডেটা এক্সপোর্ট (CSV)",
    exported: "CSV তৈরি হয়েছে (ডেমো)",
    exportedNote: "ডেমোতে কোনো ফাইল ডাউনলোড হয় না।",
    needPlan: "ডেটা এক্সপোর্ট প্রিমিয়াম / B2B সুবিধা",
    needPlanNote: "প্রিমিয়াম পাতায় প্ল্যান দেখুন।",
  },
  en: {
    detail: "Detailed view",
    detailSub: "The vegetable list is free for everyone; other items' details are Premium / B2B",
    export: "Export data (CSV)",
    exported: "CSV created (demo)",
    exportedNote: "No file is downloaded in the demo.",
    needPlan: "Data export is a Premium / B2B feature",
    needPlanNote: "See the plans on the Premium page.",
  },
};
import { useLang, num, label } from "../i18n";
import { crops, cities, CATEGORIES, marketsInCity, findJourney, fairRange, fairStatus } from "../data";
import { AiBadge, CityPicker, CropIcon, PageTitle, StatusChip } from "../components/ui";

export default function FairBoard() {
  const { t, lang } = useLang();
  const x = useTx(TX);
  const app = useApp();
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);
  const [cityId, setCityId] = useState("dhaka");
  const mkts = marketsInCity(cityId);
  // Fair ranges are literal AI-preview mock values; this only compares them with mock retail prices.
  const rows = crops.map((c) => {
    const range = fairRange(c.id, cityId);
    const cells = mkts.map((m) => {
      const price = findJourney(c.id, m.id).prices.retailer;
      return { m, price, status: fairStatus(price, range) };
    });
    return { c, range, cells };
  });
  const all = rows.flatMap((r) => r.cells);
  const count = (k) => all.filter((x) => x.status.kind === k).length;
  const short = (m) => label(m, lang).split(",")[0];

  return (
    <div>
      <PageTitle title={t.fair.title} sub={t.fair.sub}>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <AiBadge />
          <p className="text-sm text-muted">{t.fair.basis}</p>
        </div>
      </PageTitle>

      <CityPicker value={cityId} onChange={setCityId} legend={t.fair.city} cities={cities} />

      {/* the screen's one reversed plate: how many prices break the fair range */}
      <section className="mt-4 grid grid-cols-3 gap-2.5 rounded-xl bg-tarp-600 p-4 text-white sm:p-5" aria-live="polite">
        {[
          ["above", t.fair.above, "text-[#ffb4a8]"],
          ["fair", t.fair.within, "text-[#9fe0b4]"],
          ["below", t.fair.below, "text-tarp-100"],
        ].map(([k, name, tone]) => (
          <div key={k}>
            <p className={`font-display text-[40px] font-extrabold leading-none ${tone}`}>{num(count(k), lang)}</p>
            <p className="mt-1 text-sm font-semibold leading-tight">{name}</p>
            <p className="text-xs text-tarp-100">
              {num(all.length, lang)}
              {t.fair.prices}
            </p>
          </div>
        ))}
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex flex-wrap items-center gap-2 font-display text-xl font-extrabold">
            {x.detail} <PremiumTag b2b />
          </h2>
          <p className="text-sm text-muted">{x.detailSub}</p>
        </div>
        <button
          type="button"
          onClick={() => setToast(app.premium ? { message: x.exported, note: x.exportedNote } : { message: x.needPlan, note: x.needPlanNote })}
          className="flex min-h-11 items-center gap-2 rounded-lg bg-sheet px-3 font-semibold ring-1 ring-hair hover:ring-tarp-500"
        >
          <FileSpreadsheet size={18} aria-hidden="true" /> {x.export}
        </button>
      </div>
      <div className="mt-4 space-y-6">
        {[CATEGORIES.slice(0, 1), CATEGORIES.slice(1)].map((group, gi) => (
          <Locked key={gi} locked={gi === 1 && !app.premium} kind="premium">
          <div className="space-y-6">
        {group.map((k) => (
          <section key={k} aria-labelledby={`cat-${k}`}>
            <h2 id={`cat-${k}`} className="font-display mb-2 text-xl font-extrabold">{t.cats[k]}</h2>
            <ul className="divide-y divide-hair rounded-xl bg-sheet shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
              {rows
                .filter((r) => r.c.cat === k)
                .map(({ c, range, cells }) => (
                  <li key={c.id} className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <span className="flex items-center gap-2 font-semibold">
                        <CropIcon id={c.id} size={28} />
                        {label(c, lang)}
                      </span>
                      <span className="text-sm text-muted">
                        {t.fair.range}:{" "}
                        <b className="font-display text-lg text-ink">
                          ৳{num(range.low, lang)}–{num(range.high, lang)}
                        </b>
                        /{t.units[c.unit]} · {t.fair.confidence} {num(range.confidence, lang)}%
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2">
                      {cells.map(({ m, price, status }) => (
                        <Link
                          key={m.id}
                          to={`/journey?crop=${c.id}&market=${m.id}`}
                          className={`flex min-h-12 items-center justify-between gap-2 rounded-lg px-3 py-2 ${
                            status.kind === "above" ? "bg-jump-50" : "bg-ground"
                          } hover:ring-1 hover:ring-tarp-500`}
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold">{short(m)}</span>
                            <StatusChip status={status} compact />
                          </span>
                          <span className="font-display text-2xl font-extrabold">৳{num(price, lang)}</span>
                        </Link>
                      ))}
                    </div>
                  </li>
                ))}
            </ul>
          </section>
        ))}
          </div>
          </Locked>
        ))}
      </div>

      <p className="mt-6 flex items-start gap-2 rounded-lg bg-bamboo-100 px-4 py-3 text-[15px] text-[#6b5320]">
        <Landmark size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
        {t.home.govSub}
      </p>
      <Toast message={toast?.message} note={toast?.note} onClose={closeToast} />
    </div>
  );
}
