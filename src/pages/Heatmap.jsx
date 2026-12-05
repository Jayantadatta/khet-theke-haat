import { useState } from "react";
import { useSearchParams } from "react-router";
import { Map as MapIcon, Sprout, ShoppingCart, ArrowLeftRight, Lightbulb, Info, Factory, Banknote } from "lucide-react";
import { useLang, num, label } from "../i18n";
import { crops, districts, heatmap, districtById, cropById } from "../data";
import { useApp } from "../state";
import { AiBadge, CropPicker } from "../components/ui";
import { Tabs, Locked, PremiumTag, useTx, sheet } from "../components/kit";

const TX = {
  bn: {
    title: "চাহিদা-সরবরাহ ম্যাপ",
    sub: "কোন জেলায় পণ্য বেশি হয়, কোথায় চাহিদা বেশি — রঙে দেখুন",
    supply: "উৎপাদন",
    demand: "চাহিদা",
    gap: "পার্থক্য",
    item: "পণ্য",
    legendGap: ["ঘাটতি (দাম বেশি হতে পারে)", "সমান", "উদ্বৃত্ত (দাম কম হতে পারে)"],
    legendLevel: ["কম", "বেশি"],
    pick: "একটি জেলায় চাপ দিন",
    details: "জেলার বিস্তারিত",
    production: "উৎপাদন স্তর",
    demandLvl: "চাহিদা স্তর",
    farmer: "কৃষকের দাম",
    suggestion: "পরামর্শ",
    surplus: (d) => `${d}-এ উৎপাদন বেশি, দাম কম; ঢাকা ও চট্টগ্রামে চাহিদা বেশি — ${d} থেকে ঢাকায় পাঠালে লাভ বেশি।`,
    shortage: (d, n) => `${d}-এ চাহিদা বেশি, উৎপাদন কম — দাম বেশি থাকতে পারে। কাছের উদ্বৃত্ত জেলা ${n} থেকে আনলে খরচ কম।`,
    balanced: (d) => `${d}-এ চাহিদা ও উৎপাদন প্রায় সমান — দাম স্থির থাকার সম্ভাবনা।`,
    buyerHint: "ক্রেতার জন্য: উদ্বৃত্ত এলাকার কাছের বাজার থেকে কিনলে সস্তা পাবেন।",
    topSurplus: "সবচেয়ে বেশি উদ্বৃত্ত",
    topShort: "সবচেয়ে বেশি ঘাটতি",
    scale: "০–১০০ স্কেল, ডেমো ডেটা",
    of100: "/১০০",
  },
  en: {
    title: "Demand-supply map",
    sub: "Which districts grow an item and where demand is high — shown in colour",
    supply: "Supply",
    demand: "Demand",
    gap: "Gap",
    item: "Item",
    legendGap: ["Shortage (price may be higher)", "Balanced", "Surplus (price may be lower)"],
    legendLevel: ["Low", "High"],
    pick: "Tap a district",
    details: "District details",
    production: "Production level",
    demandLvl: "Demand level",
    farmer: "Farmer price",
    suggestion: "Suggestion",
    surplus: (d) => `${d} grows a lot and prices are low; Dhaka and Chattogram have high demand — sending from ${d} to Dhaka earns more.`,
    shortage: (d, n) => `${d} has high demand and low production — prices may stay high. Bringing it from the nearest surplus district, ${n}, costs less.`,
    balanced: (d) => `${d} has balanced demand and production — prices are likely to stay steady.`,
    buyerHint: "For buyers: markets near surplus areas are usually cheaper.",
    topSurplus: "Biggest surplus",
    topShort: "Biggest shortage",
    scale: "0–100 scale, demo data",
    of100: "/100",
  },
};

const GREEN = [46, 125, 79];
const RED = [200, 50, 31];
const BASE = [238, 240, 236];
const mix = (c, t) => `rgb(${c.map((v, i) => Math.round(BASE[i] + (v - BASE[i]) * t)).join(",")})`;

function colour(mode, d) {
  if (mode === "supply") return { bg: mix(GREEN, d.supply / 100), dark: d.supply > 55 };
  if (mode === "demand") return { bg: mix(RED, d.demand / 100), dark: d.demand > 55 };
  const g = d.supply - d.demand; // -100..100
  const t = Math.min(1, Math.abs(g) / 70);
  return { bg: mix(g >= 0 ? GREEN : RED, t), dark: t > 0.55 };
}

export default function Heatmap() {
  const { t, lang } = useLang();
  const x = useTx(TX);
  const app = useApp();
  const [params, setParams] = useSearchParams();
  const cropId = crops.some((c) => c.id === params.get("crop")) ? params.get("crop") : "potol";
  const [mode, setMode] = useState("gap");
  const [sel, setSel] = useState(null);
  const data = heatmap[cropId];
  const crop = cropById(cropId);
  const unit = t.units[crop.unit];

  const byGap = [...districts].sort((a, b) => data[b.id].supply - data[b.id].demand - (data[a.id].supply - data[a.id].demand));
  const surplus = byGap.slice(0, 2);
  const shortage = byGap.slice(-2).reverse();
  const cols = 7;
  const rows = Math.max(...districts.map((d) => d.y)) + 1;

  const s = sel && districtById(sel);
  const sd = s && data[s.id];
  let advice = null;
  if (s) {
    const g = sd.supply - sd.demand;
    const name = label(s, lang);
    if (g > 20) advice = x.surplus(name);
    else if (g < -20) {
      const near = districts
        .filter((d) => data[d.id].supply - data[d.id].demand > 20)
        .sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
      advice = x.shortage(name, near ? label(near, lang) : "—");
    } else advice = x.balanced(name);
  }

  return (
    <div>
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-tarp-600 text-white">
          <MapIcon size={26} aria-hidden="true" />
        </span>
        <div>
          <h1 className="font-display text-[30px] font-extrabold leading-tight sm:text-[38px]">{x.title}</h1>
          <p className="text-base text-muted">{x.sub}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <AiBadge />
          </div>
        </div>
      </div>

      <div className={`${sheet} space-y-4 p-4 sm:p-5`}>
        <CropPicker
          value={cropId}
          onChange={(v) => {
            setParams({ crop: v }, { replace: true });
          }}
          legend={x.item}
        />
        <Tabs
          value={mode}
          onChange={setMode}
          label={x.title}
          items={[
            { id: "supply", text: x.supply, icon: Sprout },
            { id: "demand", text: x.demand, icon: ShoppingCart },
            { id: "gap", text: x.gap, icon: ArrowLeftRight },
          ]}
        />
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
        <section className={`${sheet} p-3 sm:p-5`} aria-label={x.title}>
          <p className="mb-2 text-sm font-semibold text-muted">{x.pick}</p>
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, auto)` }}>
            {districts.map((d) => {
              const v = data[d.id];
              const c = colour(mode, v);
              const on = sel === d.id;
              const val = mode === "supply" ? v.supply : mode === "demand" ? v.demand : v.supply - v.demand;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSel(d.id)}
                  aria-pressed={on}
                  aria-label={`${label(d, lang)}: ${x.supply} ${v.supply}, ${x.demand} ${v.demand}`}
                  style={{ gridColumn: d.x + 1, gridRow: d.y + 1, background: c.bg }}
                  className={`flex aspect-square min-h-11 flex-col items-center justify-center overflow-hidden rounded-md p-0.5 text-center leading-none ${
                    c.dark ? "text-white" : "text-ink"
                  } ${on ? "ring-[3px] ring-ink ring-offset-1" : "hover:ring-2 hover:ring-tarp-500"}`}
                >
                  <span className="w-full truncate text-[10px] font-bold sm:text-xs">{label(d, lang)}</span>
                  <span className="font-display mt-0.5 text-sm font-extrabold sm:text-lg">
                    {val > 0 && mode === "gap" ? "+" : ""}
                    {num(val, lang)}
                  </span>
                </button>
              );
            })}
          </div>
          {/* legend */}
          <div className="mt-3 text-xs text-muted">
            {mode === "gap" ? (
              <>
                <div className="h-3 rounded-full" style={{ background: `linear-gradient(90deg, ${mix(RED, 1)}, ${mix(RED, 0)}, ${mix(GREEN, 1)})` }} aria-hidden="true" />
                <div className="mt-1 flex justify-between gap-2">
                  {x.legendGap.map((l) => (
                    <span key={l}>{l}</span>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="h-3 rounded-full" style={{ background: `linear-gradient(90deg, ${mix(mode === "supply" ? GREEN : RED, 0)}, ${mix(mode === "supply" ? GREEN : RED, 1)})` }} aria-hidden="true" />
                <div className="mt-1 flex justify-between">
                  {x.legendLevel.map((l) => (
                    <span key={l}>{l}</span>
                  ))}
                </div>
              </>
            )}
            <p className="mt-1">{x.scale}</p>
          </div>
        </section>

        <div className="space-y-4">
          <section className="grid grid-cols-2 gap-3 rounded-xl bg-tarp-600 p-4 text-white">
            <div>
              <p className="text-sm font-semibold text-tarp-100">{x.topSurplus}</p>
              {surplus.map((d) => (
                <p key={d.id} className="font-display text-xl font-extrabold leading-tight">{label(d, lang)}</p>
              ))}
            </div>
            <div>
              <p className="text-sm font-semibold text-tarp-100">{x.topShort}</p>
              {shortage.map((d) => (
                <p key={d.id} className="font-display text-xl font-extrabold leading-tight">{label(d, lang)}</p>
              ))}
            </div>
          </section>

          <section className={`${sheet} p-4 sm:p-5`} aria-live="polite">
            <h2 className="flex flex-wrap items-center gap-2 font-display text-xl font-extrabold">
              {x.details} {!app.premium && <PremiumTag />}
            </h2>
            {!s ? (
              <p className="mt-2 flex items-center gap-2 text-muted">
                <Info size={18} aria-hidden="true" /> {x.pick}
              </p>
            ) : (
              <Locked locked={!app.premium} kind="premium" className="mt-2 min-h-64">
                <div className="mt-2 space-y-3">
                  <p className="font-display text-2xl font-extrabold">{label(s, lang)}</p>
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    {[
                      [Factory, x.production, `${num(sd.supply, lang)}${x.of100}`],
                      [ShoppingCart, x.demandLvl, `${num(sd.demand, lang)}${x.of100}`],
                      [Banknote, x.farmer, `৳${num(sd.farmer, lang)}/${unit}`],
                    ].map(([Icon, k, v]) => (
                      <div key={k} className="rounded-lg bg-ground p-2">
                        <Icon size={18} className="mx-auto text-tarp-700" aria-hidden="true" />
                        <p className="mt-1 text-xs text-muted">{k}</p>
                        <p className="font-display text-lg font-extrabold leading-tight">{v}</p>
                      </div>
                    ))}
                  </div>
                  <p className="flex items-start gap-2 rounded-lg bg-bamboo-100 p-3 text-[15px] text-[#4f3d15]">
                    <Lightbulb size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      <b>{x.suggestion}:</b> {advice}
                    </span>
                  </p>
                </div>
              </Locked>
            )}
          </section>

          <p className="flex items-start gap-2 rounded-lg bg-fair-50 p-3 text-[15px] font-semibold text-fair">
            <ShoppingCart size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> {x.buyerHint}
          </p>
        </div>
      </div>
    </div>
  );
}
