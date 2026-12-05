import { useSearchParams } from "react-router";
import { MapPin, Users, CalendarDays, Sprout, Truck, CheckCircle2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Cell, ResponsiveContainer, LabelList } from "recharts";
import { useLang, num, label, shortDate } from "../i18n";
import { crops, markets, cities, marketsInCity, cropById, marketById, sourceJourney, sourcesFor } from "../data";
import { useTx } from "../components/kit";

const TX = {
  bn: {
    srcTitle: "উৎস: কোন জেলা থেকে এল?",
    srcSub: "জেলা বেছে নিন — উপরের দামের পথ সেই জেলার হিসাবে বদলে যাবে",
    hint: "বাজারে 'বগুড়ার আলু' বা 'যশোরের বেগুন' — এখানে দেখুন কোন জেলার পণ্যের দাম কত।",
    farmer: "কৃষক পান",
    km: "দূরত্ব",
    kmUnit: "কিমি",
    retail: "খুচরা দাম",
    chart: "উৎস তুলনা: জেলা অনুযায়ী কৃষকের দাম",
    transport: "পরিবহন খরচ",
    note: "জেলার দাম ও দূরত্ব আনুমানিক (ডেমো ডেটা)",
  },
  en: {
    srcTitle: "Source: which district did it come from?",
    srcSub: "Pick a district — the price journey above changes to that district",
    hint: "'Bogura potatoes' or 'Jashore brinjal' at the market — see what each district's produce costs.",
    farmer: "Farmer gets",
    km: "Distance",
    kmUnit: "km",
    retail: "Retail price",
    chart: "Source comparison: farmer price by district",
    transport: "Transport",
    note: "District prices and distances are estimates (demo data)",
  },
};
import { CrateYard, CropPicker, ROLE_COLOR, ROLE_ICON } from "../components/ui";

export default function Journey() {
  const { t, lang } = useLang();
  const x = useTx(TX);
  const [params, setParams] = useSearchParams();
  const cropId = crops.some((c) => c.id === params.get("crop")) ? params.get("crop") : "begun";
  const marketId = markets.some((m) => m.id === params.get("market")) ? params.get("market") : "kawran";
  const set = (k, v) => {
    const next = new URLSearchParams(params);
    next.set("crop", cropId);
    next.set("market", marketId);
    next.set(k, v);
    if (k === "crop") next.delete("src");
    setParams(next, { replace: true });
  };

  const srcList = sourcesFor(cropId);
  const srcIdx = Math.min(Math.max(0, Number(params.get("src")) || 0), srcList.length - 1);
  const j = sourceJourney(cropId, marketId, srcIdx);
  const crop = cropById(cropId);
  const city = marketById(marketId).city;
  const unit = t.units[crop.unit];

  return (
    <div>
      {/* the canopy: crop and market are chosen under the tarp */}
      <div className="-mx-4 -mt-5 bg-tarp-600 px-4 pb-4 pt-5 text-white lg:mx-0 lg:mt-0 lg:rounded-xl lg:p-6">
        <h1 className="font-display mb-3 text-[26px] font-extrabold leading-tight sm:text-[32px]">{t.journey.title}</h1>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-[1fr_260px] md:items-end">
        <CropPicker value={cropId} onChange={(v) => set("crop", v)} legend={t.journey.crop} tone="tarp" />
        <div>
          <label htmlFor="market" className="mb-2 flex items-center gap-2 text-sm font-semibold text-tarp-100">
            <MapPin size={16} aria-hidden="true" /> {t.journey.market}
          </label>
          <select
            id="market"
            value={marketId}
            onChange={(e) => set("market", e.target.value)}
            className="min-h-12 w-full rounded-lg bg-sheet px-3 text-base font-semibold text-ink outline-none focus:ring-2 focus:ring-crate"
          >
{cities.map((c) => (
              <optgroup key={c.id} label={label(c, lang)}>
                {marketsInCity(c.id).map((m) => (
                  <option key={m.id} value={m.id}>
                    {label(m, lang)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-6 lg:mt-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start">
        <section className="rounded-xl bg-sheet p-4 shadow-[0_1px_3px_rgba(20,30,20,0.08)] sm:p-6" aria-labelledby="total-label">
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg bg-tarp-50 px-4 py-3 text-tarp-700">
            <p id="total-label" className="max-w-[16ch] text-sm font-semibold leading-snug">
              {t.journey.total}
            </p>
            <p className="font-display text-[40px] font-extrabold sm:text-[48px] leading-none">+{num(j.totalPct, lang)}%</p>
          </div>
          <p className="mt-3 text-[15px]">
            {t.journey.share}: <b className="font-display text-xl text-farmer">৳{num(j.farmerShare, lang)}</b>
          </p>
          <div className="mt-4 sm:mt-5">
            <CrateYard journey={j} animKey={`${cropId}-${marketId}-${srcIdx}`} />
          </div>
        </section>

        <section aria-label={t.journey.title}>
          <p className="mb-2 px-1 text-sm font-semibold text-muted">
            ৳ / {t.units[crop.unit]}
          </p>
          <ol className="divide-y divide-hair rounded-xl bg-sheet px-4 shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
            {j.steps.map((s, i) => {
              const Icon = ROLE_ICON[s.role];
              const jump = i > 0 ? j.jumps[i - 1] : null;
              const hot = jump && i - 1 === j.biggest;
              return (
                <li key={s.role} className="flex min-h-[76px] items-center gap-3 py-3">
                  <span
                    className="grid size-11 shrink-0 place-items-center rounded-lg text-white"
                    style={{ background: ROLE_COLOR[s.role] }}
                  >
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-tight">{t.roles[s.role]}</p>
                    <p className={`text-sm leading-tight ${hot ? "font-bold text-jump" : "text-muted"}`}>
                      {jump
                        ? `+৳${num(jump.add, lang)} · +${num(jump.pct, lang)}%${hot ? ` · ${t.journey.biggest}` : ""}`
                        : t.journey.startPrice}
                    </p>
                    {s.role === "retailer" && <p className="text-xs text-muted">{t.journey.youPayHere}</p>}
                  </div>
                  <p className={`font-display text-[32px] font-extrabold leading-none ${hot ? "text-jump" : ""}`}>৳{num(s.price, lang)}</p>
                </li>
              );
            })}
          </ol>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 px-1 text-sm text-muted">
            <span className="flex items-center gap-2">
              <Sprout size={16} aria-hidden="true" /> {t.journey.from}: {label(j.source, lang)}
            </span>
            <span className="flex items-center gap-2">
              <Users size={16} aria-hidden="true" /> {num(j.reports, lang)} {t.journey.reports}
            </span>
            <span className="flex items-center gap-2">
              <CalendarDays size={16} aria-hidden="true" /> {shortDate(j.date, lang)}
            </span>
          </div>
          <p className="mt-2 px-1 text-xs text-muted">
            {t.priceSrc[j.reported ? "report" : marketById(marketId).priceSource === "report" ? "report" : "estimate"]} · {t.priceSrc.chain}
          </p>
        </section>
      </div>

      <section className="mt-6" aria-labelledby="src-title">
        <h2 id="src-title" className="font-display flex items-center gap-2 text-2xl font-extrabold">
          <Sprout size={24} className="text-farmer" aria-hidden="true" /> {x.srcTitle}
        </h2>
        <p className="text-sm text-muted">{x.srcSub}</p>
        <div className="mt-3 grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {srcList.map((s, i) => {
            const sj = sourceJourney(cropId, marketId, i);
            const on = i === srcIdx;
            return (
              <button
                key={s.district}
                type="button"
                aria-pressed={on}
                onClick={() => set("src", String(i))}
                className={`press flex flex-col rounded-xl p-3 text-left ${on ? "bg-farmer text-white" : "bg-sheet shadow-[0_1px_3px_rgba(20,30,20,0.08)] ring-1 ring-transparent hover:ring-tarp-500"}`}
              >
                <span className="flex items-center gap-2 font-display text-xl font-extrabold">
                  {on && <CheckCircle2 size={18} aria-hidden="true" />}
                  {label(s, lang)}
                </span>
                <span className={`mt-1 text-xs ${on ? "text-white/85" : "text-muted"}`}>{x.farmer}</span>
                <span className="font-display text-2xl font-extrabold leading-none">৳{num(s.farmer, lang)}</span>
                <span className={`mt-1.5 flex items-center gap-1.5 text-xs ${on ? "text-white/85" : "text-muted"}`}>
                  <Truck size={13} aria-hidden="true" /> {num(s.km[city], lang)} {x.kmUnit} · {x.retail} ৳{num(sj.prices.retailer, lang)}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 rounded-xl bg-sheet p-4 shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
          <h3 className="text-sm font-semibold text-muted">
            {x.chart} (৳/{unit})
          </h3>
          <div className="mt-2 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={srcList.map((s) => ({ name: label(s, lang), v: s.farmer }))} margin={{ top: 18, right: 4, left: -18, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#50564f" }} tickLine={false} axisLine={{ stroke: "#c9a35b", strokeWidth: 2 }} interval={0} />
                <YAxis hide domain={[0, "dataMax + 10"]} />
                <Bar dataKey="v" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                  {srcList.map((s, i) => (
                    <Cell key={s.district} fill={i === srcIdx ? "#2e7d4f" : "#cfe0f5"} />
                  ))}
                  <LabelList dataKey="v" position="top" formatter={(v) => `৳${num(v, lang)}`} style={{ fontSize: 12, fontWeight: 700, fill: "#1c1c1a" }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs text-muted">
            {x.transport}: ~৳{num(j.transport, lang)}/{unit} · {x.note}
          </p>
        </div>
        <p className="mt-3 rounded-lg bg-bamboo-100 px-4 py-3 text-[15px] text-[#6b5320]">{x.hint}</p>
      </section>
    </div>
  );
}
