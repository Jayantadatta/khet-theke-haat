import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ReferenceDot, ResponsiveContainer } from "recharts";
import { CalendarCheck, MapPin, Lightbulb, Gauge, CloudFog, Leaf, Truck, Eye, ArrowUp, ArrowDown, Sun, Cloud, CloudRain, CloudSun, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useApp } from "../state";
import { Locked, PremiumTag, useTx } from "../components/kit";
import { useLang, num, label, shortDate } from "../i18n";
import { crops, forecasts, marketById, cropById, today, forecastExtra, weather, sourcesFor } from "../data";

const TX = {
  bn: {
    reasons: "দাম ওঠানামার কারণ",
    kinds: { weather: "আবহাওয়া", season: "মৌসুম", supply: "সরবরাহ চেইন", behaviour: "বাজার আচরণ / মজুতদারি সন্দেহ" },
    impact: { high: "প্রভাব বেশি", medium: "প্রভাব মাঝারি", low: "প্রভাব কম" },
    dirUp: "দাম বাড়াতে পারে",
    dirDown: "দাম কমাতে পারে",
    weatherT: (d) => `৭ দিনের আবহাওয়া: ${d}`,
    weatherNote: "ডেমো আবহাওয়া — কোনো আবহাওয়া API ব্যবহার হয় না",
    icons: { sun: "রোদ", fog: "ঘন কুয়াশা", cloud: "মেঘলা", rain: "বৃষ্টি", haze: "ধোঁয়াশা" },
    signals: "এই সপ্তাহের সংকেত",
    free3: "আগামী ৩ দিন (ফ্রি)",
    full7: "পুরো ৭ দিন",
    up: "বাড়তে পারে",
    down: "কমতে পারে",
    flat: "প্রায় স্থির",
    conf: "আস্থা",
    likely: "সব দাম সম্ভাব্য — নিশ্চিত দামের প্রতিশ্রুতি নয়",
  },
  en: {
    reasons: "Why prices may move",
    kinds: { weather: "Weather", season: "Season", supply: "Supply chain", behaviour: "Market behaviour / possible hoarding" },
    impact: { high: "High impact", medium: "Medium impact", low: "Low impact" },
    dirUp: "may push prices up",
    dirDown: "may push prices down",
    weatherT: (d) => `7-day weather: ${d}`,
    weatherNote: "Demo weather — no weather API is used",
    icons: { sun: "Sunny", fog: "Dense fog", cloud: "Cloudy", rain: "Rain", haze: "Haze" },
    signals: "This week's signals",
    free3: "Next 3 days (free)",
    full7: "Full 7 days",
    up: "may rise",
    down: "may fall",
    flat: "about steady",
    conf: "confidence",
    likely: "All prices are likely estimates — never a promised price",
  },
};
const KIND_ICON = { weather: CloudFog, season: Leaf, supply: Truck, behaviour: Eye };
const SKY = { sun: Sun, fog: CloudFog, cloud: Cloud, rain: CloudRain, haze: CloudSun };
const WD = { bn: ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"], en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };

function Signal({ c, pct, conf, dir, x, lang }) {
  const Icon = dir === "up" ? TrendingUp : dir === "down" ? TrendingDown : Minus;
  return (
    <li className="flex items-center gap-2 py-2">
      <CropIcon id={c.id} size={24} />
      <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{label(c, lang)}</span>
      <span className={`flex items-center gap-1.5 text-sm font-bold ${dir === "up" ? "text-jump" : dir === "down" ? "text-fair" : "text-muted"}`}>
        <Icon size={16} aria-hidden="true" />
        {dir === "flat" ? x.flat : `${dir === "up" ? "+" : "−"}${num(pct, lang)}% ${x[dir]}`}
      </span>
      <span className="w-16 text-right text-xs text-muted">
        {x.conf} {num(conf, lang)}%
      </span>
    </li>
  );
}

const FORECAST_ITEMS = crops.filter((c) => forecasts[c.id]);
import { AiBadge, CropIcon, CropPicker, PageTitle } from "../components/ui";

const INK = "#1f5fa8";
const PREDICT = "#f07b1d";
const AXIS = { fontSize: 12, fill: "#50564f", fontFamily: "Hind Siliguri" };

export default function Forecast() {
  const { t, lang } = useLang();
  const x = useTx(TX);
  const app = useApp();
  const [cropId, setCropId] = useState("begun");
  const factors = forecastExtra.factors[cropId];
  const srcId = sourcesFor(cropId)[0].district;
  const wxId = weather[srcId] ? srcId : "dhaka";
  const wxName = label(sourcesFor(cropId).find((s) => s.district === wxId) ?? { bn: "ঢাকা", en: "Dhaka" }, lang);
  const outlook = forecastExtra.outlook;
  // Every number below is a literal value from mock.json. No prediction runs in the browser.
  const f = forecasts[cropId];
  const market = marketById(f.market);
  const crop = cropById(cropId);
  const kg = lang === "bn" ? "কেজি" : "kg";

  return (
    <div>
      <PageTitle title={t.forecast.title} sub={t.forecast.sub}>
        <div className="mt-3">
          <AiBadge />
        </div>
      </PageTitle>

      <CropPicker value={cropId} onChange={setCropId} legend={t.journey.crop} items={FORECAST_ITEMS} />

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
        {/* the screen's dominant shape: the chart */}
        <section className="rounded-xl bg-sheet p-4 shadow-[0_1px_3px_rgba(20,30,20,0.08)] sm:p-6">
          <h2 className="flex items-center gap-2 font-semibold">
            <CropIcon id={cropId} size={24} /> {label(crop, lang)} · {t.forecast.chartTitle}
          </h2>
          <div className="mb-2 mt-1 flex flex-wrap gap-x-4 text-xs text-muted">
            <span className="flex items-center gap-2">
              <span className="h-[3px] w-5 rounded" style={{ background: INK }} aria-hidden="true" /> {t.forecast.actual}
            </span>
            <span className="flex items-center gap-2">
              <span className="h-0 w-5 border-t-[3px] border-dashed" style={{ borderColor: PREDICT }} aria-hidden="true" /> {t.forecast.predicted}
            </span>
          </div>
          <div className="h-64 w-full sm:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={f.series} margin={{ top: 14, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid stroke="#d3d7d0" vertical={false} />
                <XAxis dataKey="date" tickFormatter={(d) => shortDate(d, lang)} interval={6} tick={AXIS} tickLine={false} axisLine={{ stroke: "#c9a35b", strokeWidth: 2 }} />
                <YAxis
                  domain={["dataMin - 3", "dataMax + 3"]}
                  allowDecimals={false}
                  tickFormatter={(v) => `৳${num(Math.round(v), lang)}`}
                  tick={AXIS}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  labelFormatter={(d) => shortDate(d, lang)}
                  formatter={(v, name) => [`৳${num(v, lang)}`, name === "actual" ? t.forecast.actual : t.forecast.predicted]}
                  contentStyle={{ borderRadius: 8, border: "1px solid #d3d7d0", fontFamily: "Hind Siliguri" }}
                />
                <ReferenceLine
                  x={today}
                  stroke="#50564f"
                  strokeDasharray="4 4"
                  label={{ value: t.forecast.today, position: "insideTopLeft", fontSize: 12, fill: "#50564f" }}
                />
                <Line type="monotone" dataKey="actual" stroke={INK} strokeWidth={3} dot={false} isAnimationActive={false} />
                <Line type="monotone" dataKey="forecast" stroke={PREDICT} strokeWidth={3} strokeDasharray="7 5" dot={{ r: 3, fill: PREDICT }} isAnimationActive={false} />
                <ReferenceDot x={f.best.date} y={f.best.price} r={8} fill="#2e7d4f" stroke="#fff" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="space-y-4">
          {/* the screen's one reversed plate */}
          <section className="rounded-xl bg-tarp-600 p-5 text-white">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-tarp-100">
              <CalendarCheck size={18} aria-hidden="true" /> {t.forecast.bestTime}
            </h2>
            <p className="font-display mt-2 text-[28px] font-extrabold leading-tight">
              {lang === "bn" ? f.best.dayBn : f.best.dayEn}, {label(market, lang).split(",")[0]}
            </p>
            <p className="mt-1 text-lg">
              {t.forecast.expected}{" "}
              <b className="font-display text-[40px] font-extrabold leading-none">
                ৳{num(f.best.price, lang)}/{kg}
              </b>
            </p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-white/25 pt-3 text-sm text-tarp-100">
              <span className="flex items-center gap-1.5">
                <MapPin size={14} aria-hidden="true" /> {label(market, lang)}
              </span>
              <span className="flex items-center gap-1.5">
                <Gauge size={14} aria-hidden="true" /> {t.forecast.confidence}: {num(f.confidence, lang)}%
              </span>
              <span>{shortDate(f.best.date, lang)}</span>
            </div>
          </section>

          <section className="rounded-xl bg-sheet p-5 shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
            <h2 className="mb-2 flex items-center gap-2 font-semibold">
              <Lightbulb size={18} className="text-crate" aria-hidden="true" /> {t.forecast.why}
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-[15px] marker:text-crate">
              {(lang === "bn" ? f.whyBn : f.whyEn).map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* reasons */}
      <section className="mt-6" aria-labelledby="reasons">
        <h2 id="reasons" className="font-display flex flex-wrap items-center gap-2 text-2xl font-extrabold">
          {x.reasons} <AiBadge />
        </h2>
        <ul className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2">
          {factors.map((fc) => {
            const Icon = KIND_ICON[fc.kind];
            const up = fc.dir === "up";
            return (
              <li key={fc.kind + fc.en} className="flex items-start gap-3 rounded-xl bg-sheet p-4 shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
                <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-tarp-50 text-tarp-700">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-muted">{x.kinds[fc.kind]}</p>
                  <p className="font-semibold leading-snug">{lang === "bn" ? fc.bn : fc.en}</p>
                  <p className={`mt-1 flex items-center gap-1.5 text-sm font-bold ${up ? "text-jump" : "text-fair"}`}>
                    {up ? <ArrowUp size={16} aria-hidden="true" /> : <ArrowDown size={16} aria-hidden="true" />}
                    {up ? x.dirUp : x.dirDown} · <span className="text-muted">{x.impact[fc.impact]}</span>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* weather strip */}
      <section className="mt-6 rounded-xl bg-sheet p-4 shadow-[0_1px_3px_rgba(20,30,20,0.08)] sm:p-5" aria-labelledby="wx">
        <h2 id="wx" className="font-semibold">{x.weatherT(wxName)}</h2>
        <ul className="mt-3 grid grid-cols-7 gap-1 text-center">
          {weather[wxId].map((d) => {
            const Icon = SKY[d.icon];
            return (
              <li key={d.date} className="rounded-lg bg-ground px-0.5 py-2">
                <p className="text-xs font-bold">{WD[lang][new Date(d.date + "T00:00:00Z").getUTCDay()]}</p>
                <Icon size={24} className="mx-auto my-1 text-tarp-700" aria-label={x.icons[d.icon]} />
                <p className="font-display text-base font-extrabold leading-none">{num(d.max, lang)}°</p>
                <p className="text-xs text-muted">{num(d.min, lang)}°</p>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-xs text-muted">{x.weatherNote}</p>
      </section>

      {/* weekly signals */}
      <section className="mt-6" aria-labelledby="signals">
        <h2 id="signals" className="font-display flex flex-wrap items-center gap-2 text-2xl font-extrabold">
          {x.signals} <AiBadge />
        </h2>
        <p className="text-sm text-muted">{x.likely}</p>
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
          <div className="rounded-xl bg-sheet p-4 shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
            <h3 className="font-semibold">{x.free3}</h3>
            <ul className="divide-y divide-hair">
              {crops.map((c) => (
                <Signal key={c.id} c={c} pct={outlook[c.id].pct3} conf={outlook[c.id].conf3} dir={outlook[c.id].dir} x={x} lang={lang} />
              ))}
            </ul>
          </div>
          <div className="rounded-xl bg-sheet p-4 shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
            <h3 className="flex items-center gap-2 font-semibold">
              {x.full7} {!app.premium && <PremiumTag />}
            </h3>
            <Locked locked={!app.premium} kind="premium">
              <ul className="divide-y divide-hair">
                {crops.map((c) => (
                  <Signal key={c.id} c={c} pct={outlook[c.id].pct} conf={outlook[c.id].confidence} dir={outlook[c.id].dir} x={x} lang={lang} />
                ))}
              </ul>
            </Locked>
          </div>
        </div>
      </section>
    </div>
  );
}
