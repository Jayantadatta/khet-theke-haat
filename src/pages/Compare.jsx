import { Link, useSearchParams } from "react-router";
import { MapPin, ArrowRight, CheckCircle2 } from "lucide-react";
import { useLang, num, label } from "../i18n";
import { crops, cities, marketsInCity, findJourney, cropById, fairRange, fairStatus } from "../data";
import { AiBadge, CityPicker, CropIcon, CropPicker, StatusChip } from "../components/ui";

export default function Compare() {
  const { t, lang } = useLang();
  const [params, setParams] = useSearchParams();
  const cityId = cities.some((c) => c.id === params.get("city")) ? params.get("city") : "dhaka";
  const cropId = crops.some((c) => c.id === params.get("crop")) ? params.get("crop") : "begun";
  const set = (k, v) => {
    const next = new URLSearchParams(params);
    next.set("city", cityId);
    next.set("crop", cropId);
    next.set(k, v);
    setParams(next, { replace: true });
  };

  const crop = cropById(cropId);
  const unit = t.units[crop.unit];
  const [a, b] = marketsInCity(cityId);
  const range = fairRange(cropId, cityId);
  // Display arithmetic only: compare two literal mock prices.
  const side = (m) => {
    const j = findJourney(cropId, m.id);
    return { m, j, price: j.prices.retailer, status: fairStatus(j.prices.retailer, range) };
  };
  const A = side(a);
  const B = side(b);
  const diff = Math.abs(A.price - B.price);
  const best = A.price === B.price ? null : A.price < B.price ? A : B;
  const other = best === A ? B : A;
  const savePct = best ? Math.round((diff / other.price) * 100) : 0;

  const short = (m) => label(m, lang).split(",")[0];
  const rows = crops.map((c) => {
    const pa = findJourney(c.id, a.id).prices.retailer;
    const pb = findJourney(c.id, b.id).prices.retailer;
    return { c, pa, pb };
  });
  const cheaperAtB = rows.filter((r) => r.pb < r.pa).length;
  const cheaperAtA = rows.filter((r) => r.pa < r.pb).length;
  const leader = cheaperAtB >= cheaperAtA ? b : a;

  return (
    <div>
      {/* the canopy: city and item are chosen under the tarp */}
      <div className="-mx-4 -mt-5 space-y-3 bg-tarp-600 px-4 pb-4 pt-5 text-white lg:mx-0 lg:mt-0 lg:rounded-xl lg:p-6">
        <h1 className="font-display text-[26px] font-extrabold leading-tight sm:text-[32px]">{t.compare.title}</h1>
        <CityPicker value={cityId} onChange={(v) => set("city", v)} legend={t.compare.city} tone="tarp" cities={cities} />
        <CropPicker value={cropId} onChange={(v) => set("crop", v)} legend={t.journey.crop} tone="tarp" />
      </div>

      <section className="mt-4 rounded-xl bg-sheet p-4 shadow-[0_1px_3px_rgba(20,30,20,0.08)] sm:p-6" aria-live="polite">
        <h2 className="mb-3 flex items-center gap-2 font-semibold">
          <CropIcon id={cropId} size={26} /> {label(crop, lang)} · {t.compare.retail} (৳/{unit})
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {[A, B].map((s) => {
            const win = best === s;
            return (
              <div
                key={s.m.id}
                className={`flex flex-col rounded-lg p-3 sm:p-4 ${win ? "bg-fair-50 ring-2 ring-fair" : "bg-ground"}`}
              >
                <p className="flex min-h-10 items-start gap-1 text-sm font-semibold leading-tight">
                  <MapPin size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                  {short(s.m)}
                </p>
                <p className="font-display mt-1 text-[40px] font-extrabold leading-none sm:text-[48px]">৳{num(s.price, lang)}</p>
                <p className="mt-1 text-xs text-muted">
                  {t.compare.farmer}: ৳{num(s.j.prices.farmer, lang)}
                </p>
                <div className="mt-2">
                  <StatusChip status={s.status} compact />
                </div>
                {win && (
                  <p className="mt-3 flex items-center gap-1 font-bold text-fair">
                    <CheckCircle2 size={18} aria-hidden="true" /> {t.compare.buyHere}
                  </p>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[15px] font-semibold">
          {best ? (
            <>
              {short(best.m)}: {t.compare.save(num(diff, lang), unit, num(savePct, lang))}
            </>
          ) : (
            t.compare.same
          )}
        </p>
        <p className="mt-1 text-xs text-muted">
          {[A, B].map((s) => `${short(s.m)}: ${t.priceSrc[s.j.reported ? "report" : "estimate"]}`).join(" · ")}
        </p>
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

      <section className="mt-6" aria-labelledby="all-title">
        <h2 id="all-title" className="font-display text-2xl font-extrabold">{t.compare.allTitle}</h2>
        <p className="text-sm text-muted">
          {t.compare.allSub(num(leader === b ? cheaperAtB : cheaperAtA, lang), num(rows.length, lang), short(leader))}
        </p>
        <div className="mt-3 overflow-hidden rounded-xl bg-sheet shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
          <div className="grid grid-cols-[minmax(0,1fr)_76px_76px] gap-2 border-b border-hair px-4 py-2 text-xs font-bold text-muted sm:grid-cols-[minmax(0,1fr)_120px_120px]">
            <span />
            <span className="text-right">{short(a)}</span>
            <span className="text-right">{short(b)}</span>
          </div>
          <ul className="divide-y divide-hair">
            {rows.map(({ c, pa, pb }) => (
              <li key={c.id}>
                <Link
                  to={`/compare?city=${cityId}&crop=${c.id}`}
                  className={`grid min-h-14 grid-cols-[minmax(0,1fr)_76px_76px] items-center gap-2 px-4 py-2 hover:bg-tarp-50 sm:grid-cols-[minmax(0,1fr)_120px_120px] ${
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
        <Link to={`/journey?crop=${cropId}&market=${best ? best.m.id : a.id}`} className="mt-3 inline-flex min-h-11 items-center gap-1 font-semibold text-tarp-700 hover:underline">
          {t.home.see} <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
