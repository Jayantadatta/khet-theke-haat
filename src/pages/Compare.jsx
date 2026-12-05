import AdBanner from "../components/AdBanner";
import { Link, useSearchParams } from "react-router";
import { ArrowRight, CheckCircle2, Trophy, MapPin, Truck } from "lucide-react";
import { useLang, num, label } from "../i18n";
import { crops, cities, marketsInCity, findJourney, cropById, fairRange, fairStatus, areasInCity, effectiveCosts } from "../data";
import { useTx } from "../components/kit";

const TX = {
  bn: {
    area: "আপনার এলাকা",
    qty: "কতটুকু কিনবেন",
    line: (km, tr, q, u, tot) => `${km} কিমি · যাতায়াত ~৳${tr} · ${q} ${u}-এর মোট ৳${tot}`,
    bestTotal: "যাতায়াতসহ সবচেয়ে সাশ্রয়ী",
    effNote: "মোট খরচ = দাম × পরিমাণ + আসা-যাওয়ার খরচ (আনুমানিক, GPS ছাড়া)",
  },
  en: {
    area: "Your area",
    qty: "How much",
    line: (km, tr, q, u, tot) => `${km} km · travel ~৳${tr} · total for ${q} ${u} ৳${tot}`,
    bestTotal: "Cheapest including travel",
    effNote: "Total cost = price × quantity + round-trip travel (estimate, no GPS)",
  },
};
import { AiBadge, CityPicker, CropIcon, CropPicker, StatusChip } from "../components/ui";

const field =
  "min-h-12 w-full rounded-lg bg-sheet px-3 text-base font-semibold ring-1 ring-hair outline-none focus:ring-2 focus:ring-tarp-600";

export default function Compare() {
  const { t, lang } = useLang();
  const x = useTx(TX);
  const [params, setParams] = useSearchParams();
  const cityId = cities.some((c) => c.id === params.get("city")) ? params.get("city") : "dhaka";
  const cropId = crops.some((c) => c.id === params.get("crop")) ? params.get("crop") : "begun";
  const mkts = marketsInCity(cityId);
  const set = (patch) => {
    const next = new URLSearchParams(params);
    next.set("city", cityId);
    next.set("crop", cropId);
    for (const [k, v] of Object.entries(patch)) v == null ? next.delete(k) : next.set(k, v);
    setParams(next, { replace: true });
  };

  const crop = cropById(cropId);
  const unit = t.units[crop.unit];
  const cityAreas = areasInCity(cityId);
  const areaId = cityAreas.some((a) => a.id === params.get("area")) ? params.get("area") : cityAreas[0].id;
  const qty = [1, 2, 5, 10].includes(Number(params.get("qty"))) ? Number(params.get("qty")) : 2;
  const eff = Object.fromEntries(effectiveCosts(cropId, areaId, qty).map((e) => [e.market.id, e]));
  const bestEff = Object.values(eff).reduce((b, e) => (e.total < b.total ? e : b));
  const range = fairRange(cropId, cityId);
  const short = (m) => label(m, lang).split(",")[0];
  const priceAt = (cId, mId) => findJourney(cId, mId).prices.retailer;

  // Display arithmetic only: sort the literal mock prices of every market in the city.
  const ranked = mkts
    .map((m) => {
      const j = findJourney(cropId, m.id);
      return { m, j, price: j.prices.retailer, status: fairStatus(j.prices.retailer, range) };
    })
    .sort((x, y) => x.price - y.price);
  const cheapest = ranked[0];
  const dearest = ranked[ranked.length - 1];
  const max = dearest.price;
  const spread = dearest.price - cheapest.price;
  const spreadPct = spread ? Math.round((spread / dearest.price) * 100) : 0;

  // Which market is cheapest for the most items in this city.
  const wins = Object.fromEntries(mkts.map((m) => [m.id, 0]));
  for (const c of crops) {
    const best = mkts.reduce((b, m) => (priceAt(c.id, m.id) < priceAt(c.id, b.id) ? m : b));
    wins[best.id] += 1;
  }
  const leader = mkts.reduce((b, m) => (wins[m.id] > wins[b.id] ? m : b));

  // Head to head: two markets the shopper picks (default: cheapest vs dearest for this item).
  const valid = (id) => mkts.some((m) => m.id === id);
  const aId = valid(params.get("a")) ? params.get("a") : cheapest.m.id;
  let bId = valid(params.get("b")) ? params.get("b") : dearest.m.id;
  if (bId === aId) bId = mkts.find((m) => m.id !== aId).id;
  const a = mkts.find((m) => m.id === aId);
  const b = mkts.find((m) => m.id === bId);
  const rows = crops.map((c) => ({ c, pa: priceAt(c.id, a.id), pb: priceAt(c.id, b.id) }));
  const cheaperAtA = rows.filter((r) => r.pa < r.pb).length;
  const cheaperAtB = rows.filter((r) => r.pb < r.pa).length;

  return (
    <div>
      {/* the canopy: city and item are chosen under the tarp */}
      <div className="-mx-4 -mt-5 space-y-3 bg-tarp-600 px-4 pb-4 pt-5 text-white lg:mx-0 lg:mt-0 lg:rounded-xl lg:p-6">
        <h1 className="font-display text-[26px] font-extrabold leading-tight sm:text-[32px]">{t.compare.title}</h1>
        <CityPicker value={cityId} onChange={(v) => set({ city: v, a: null, b: null, area: null })} legend={t.compare.city} tone="tarp" cities={cities} />
        <CropPicker value={cropId} onChange={(v) => set({ crop: v })} legend={t.journey.crop} tone="tarp" />
      </div>

      {/* every market in the city, cheapest first */}
      <section className="mt-4 rounded-xl bg-sheet p-4 shadow-[0_1px_3px_rgba(20,30,20,0.08)] sm:p-6" aria-live="polite">
        <h2 className="flex items-center gap-2 font-semibold">
          <CropIcon id={cropId} size={26} /> {label(crop, lang)} · {t.compare.retail} (৳/{unit})
        </h2>
        <p className="mt-1 text-sm text-muted">{t.compare.rankSub(num(mkts.length, lang))}</p>
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_120px] gap-2">
          <label className="min-w-0">
            <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-muted">
              <MapPin size={13} aria-hidden="true" /> {x.area}
            </span>
            <select value={areaId} onChange={(e) => set({ area: e.target.value })} className="min-h-11 w-full rounded-lg bg-sheet px-3 font-semibold ring-1 ring-hair outline-none focus:ring-2 focus:ring-tarp-600">
              {cityAreas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a[lang]}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="mb-1 block text-xs font-semibold text-muted">{x.qty}</span>
            <select value={qty} onChange={(e) => set({ qty: e.target.value })} className="min-h-11 w-full rounded-lg bg-sheet px-3 font-semibold ring-1 ring-hair outline-none focus:ring-2 focus:ring-tarp-600">
              {[1, 2, 5, 10].map((n) => (
                <option key={n} value={n}>
                  {num(n, lang)} {unit}
                </option>
              ))}
            </select>
          </label>
        </div>

        <ol className="mt-3 space-y-2">
          {ranked.map((s, i) => {
            const win = i === 0 && spread > 0;
            const extra = s.price - cheapest.price;
            return (
              <li key={s.m.id} className={`rounded-lg p-3 ${win ? "bg-fair-50 ring-2 ring-fair" : "bg-ground"}`}>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-display grid size-9 shrink-0 place-items-center rounded-md text-lg font-extrabold ${
                      win ? "bg-fair text-white" : "bg-sheet text-ink ring-1 ring-hair"
                    }`}
                  >
                    {num(i + 1, lang)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-tight">{short(s.m)}</p>
                    <p className="text-xs text-muted">
                      {t.compare.farmer}: ৳{num(s.j.prices.farmer, lang)} · {t.priceSrc[s.j.reported ? "report" : "estimate"]}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-[30px] font-extrabold leading-none sm:text-[36px]">৳{num(s.price, lang)}</p>
                    <p className={`text-xs font-bold ${extra ? "text-muted" : "text-fair"}`}>
                      {extra ? `+৳${num(extra, lang)}` : t.compare.lowest}
                    </p>
                  </div>
                </div>
                {/* bar: this market's price against the dearest in the city */}
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-sheet" aria-hidden="true">
                  <div
                    className={`h-full rounded-full ${win ? "bg-fair" : "bg-tarp-600"}`}
                    style={{ width: `${Math.round((s.price / max) * 100)}%` }}
                  />
                </div>
                <p className="mt-2 flex items-center gap-2 text-xs text-muted">
                  <Truck size={13} className="shrink-0" aria-hidden="true" />
                  {x.line(num(eff[s.m.id].km, lang), num(eff[s.m.id].travel, lang), num(qty, lang), unit, num(eff[s.m.id].total, lang))}
                </p>
                {bestEff.market.id === s.m.id && (
                  <p className="mt-1 inline-flex items-center gap-1.5 rounded-md bg-tarp-600 px-2 py-0.5 text-xs font-bold text-white">
                    <Truck size={12} aria-hidden="true" /> {x.bestTotal}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <StatusChip status={s.status} compact />
                  {win && (
                    <span className="flex items-center gap-1.5 text-sm font-bold text-fair">
                      <CheckCircle2 size={17} aria-hidden="true" /> {t.compare.buyHere}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <p className="mt-3 text-[15px] font-semibold">
          {spread
            ? t.compare.spread(short(cheapest.m), short(dearest.m), num(spread, lang), unit, num(spreadPct, lang))
            : t.compare.same}
        </p>
        <p className="mt-1 text-xs text-muted">{x.effNote}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-hair pt-3 text-sm">
          <AiBadge />
          <span>
            {t.compare.fairLabel}:{" "}
            <b className="font-display text-lg">
              ৳{num(range.low, lang)}–{num(range.high, lang)}
            </b>
            /{unit}
          </span>
        </div>
      </section>

      {/* the city's overall cheapest market */}
      <section className="mt-4 flex items-center gap-3 rounded-xl bg-tarp-50 p-4 sm:p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-tarp-600 text-white">
          <Trophy size={22} aria-hidden="true" />
        </span>
        <p className="text-[15px]">
          {t.compare.leader(short(leader), num(wins[leader.id], lang), num(crops.length, lang))}
        </p>
      </section>

      {/* head to head, item by item */}
      <section className="mt-6" aria-labelledby="all-title">
        <h2 id="all-title" className="font-display text-2xl font-extrabold">{t.compare.allTitle}</h2>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {[
            ["a", a, t.compare.marketA],
            ["b", b, t.compare.marketB],
          ].map(([key, m, lbl]) => (
            <label key={key} className="min-w-0">
              <span className="mb-1 block text-sm font-semibold text-muted">{lbl}</span>
              <select value={m.id} onChange={(e) => set({ [key]: e.target.value })} className={field}>
                {mkts
                  .filter((x) => x.id === m.id || x.id !== (key === "a" ? b.id : a.id))
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {short(x)}
                    </option>
                  ))}
              </select>
            </label>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">
          {t.compare.allSub(short(a), num(cheaperAtA, lang), short(b), num(cheaperAtB, lang), num(rows.length, lang))}
        </p>
        <div className="mt-3 overflow-hidden rounded-xl bg-sheet shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
          <div className="grid grid-cols-[minmax(0,1fr)_84px_84px] gap-2 border-b border-hair px-4 py-2 text-xs font-bold text-muted sm:grid-cols-[minmax(0,1fr)_140px_140px]">
            <span />
            <span className="truncate text-right">{short(a)}</span>
            <span className="truncate text-right">{short(b)}</span>
          </div>
          <ul className="divide-y divide-hair">
            {rows.map(({ c, pa, pb }) => (
              <li key={c.id}>
                <Link
                  to={`/compare?city=${cityId}&crop=${c.id}&a=${a.id}&b=${b.id}`}
                  className={`grid min-h-14 grid-cols-[minmax(0,1fr)_84px_84px] items-center gap-2 px-4 py-2 hover:bg-tarp-50 sm:grid-cols-[minmax(0,1fr)_140px_140px] ${
                    c.id === cropId ? "bg-tarp-50" : ""
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2 font-semibold">
                    <CropIcon id={c.id} size={26} className="shrink-0" />
                    <span className="truncate">{label(c, lang)}</span>
                  </span>
                  {[pa, pb].map((p, i) => {
                    const low = p < (i === 0 ? pb : pa);
                    return (
                      <span key={i} className={`font-display text-right text-xl font-extrabold ${low ? "text-fair" : ""}`}>
                        {low && <span className="sr-only">{t.compare.cheaper}: </span>}৳{num(p, lang)}
                      </span>
                    );
                  })}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <Link
          to={`/journey?crop=${cropId}&market=${cheapest.m.id}`}
          className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold text-tarp-700 hover:underline"
        >
          {t.home.see} <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>

      <AdBanner layout="row" className="mt-8" />
    </div>
  );
}
