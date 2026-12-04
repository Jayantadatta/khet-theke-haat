import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ReferenceDot, ResponsiveContainer } from "recharts";
import { CalendarCheck, MapPin, Lightbulb, Gauge } from "lucide-react";
import { useLang, num, label, shortDate } from "../i18n";
import { crops, forecasts, marketById, cropById, today } from "../data";

const FORECAST_ITEMS = crops.filter((c) => forecasts[c.id]);
import { AiBadge, CropIcon, CropPicker, PageTitle } from "../components/ui";

const INK = "#1f5fa8";
const PREDICT = "#f07b1d";
const AXIS = { fontSize: 12, fill: "#50564f", fontFamily: "Hind Siliguri" };

export default function Forecast() {
  const { t, lang } = useLang();
  const [cropId, setCropId] = useState("begun");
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

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
        {/* the screen's dominant shape: the chart */}
        <section className="rounded-xl bg-sheet p-4 shadow-[0_1px_3px_rgba(20,30,20,0.08)] sm:p-6">
          <h2 className="flex items-center gap-2 font-semibold">
            <CropIcon id={cropId} size={24} /> {label(crop, lang)} · {t.forecast.chartTitle}
          </h2>
          <div className="mb-2 mt-1 flex flex-wrap gap-x-4 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-[3px] w-5 rounded" style={{ background: INK }} aria-hidden="true" /> {t.forecast.actual}
            </span>
            <span className="flex items-center gap-1.5">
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
              <span className="flex items-center gap-1">
                <MapPin size={14} aria-hidden="true" /> {label(market, lang)}
              </span>
              <span className="flex items-center gap-1">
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
    </div>
  );
}
