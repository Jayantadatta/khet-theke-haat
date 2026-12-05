import { useCallback, useRef, useState } from "react";
import { FileText, Lock, Unlock, FileDown, Store, TrendingUp, TrendingDown, Minus, CalendarCheck, Sprout, Scale, ShoppingCart } from "lucide-react";
import { useLang, num, label } from "../i18n";
import { crops, markets, CATEGORIES, findJourney, cropById, marketById, forecastExtra, sourcesFor, heatmap, districts } from "../data";
import { useApp } from "../state";
import { AiBadge, CropIcon, Toast } from "../components/ui";
import { Locked, QuotaPill, PremiumTag, useTx, sheet } from "../components/kit";

const TX = {
  bn: {
    title: "পণ্যভিত্তিক রিপোর্ট",
    sub: "প্রতিটি পণ্যের আজকের দাম, সম্ভাব্য দাম আর কেনা-বেচার সেরা সময় — এক পাতায়",
    pick: "একটি পণ্য বেছে নিন",
    rule: "বেসিকে সপ্তাহে ২টি রিপোর্ট খোলা যায় (বাজার বটের সাথে একই হিসাব)",
    cheapest: "আজ সবচেয়ে সস্তা",
    dearest: "আজ সবচেয়ে দামি",
    source: "সেরা উৎস জেলা",
    sourceLine: (d, p, u) => `${d} · কৃষক পান ৳${p}/${u}`,
    outlook: "সম্ভাব্য দাম, আগামী ৭ দিন",
    up: "বাড়তে পারে",
    down: "কমতে পারে",
    flat: "প্রায় স্থির",
    conf: "আস্থা",
    buyDay: "ক্রেতার জন্য: কেনার ভালো দিন",
    sellDay: "বিক্রেতার জন্য: কোথায় ও কবে বেচবেন",
    demand: "চাহিদা-সরবরাহ অবস্থা",
    surplus: "দেশে উদ্বৃত্ত — দাম কম থাকার সম্ভাবনা",
    shortage: "দেশে ঘাটতি — দাম বাড়ার সম্ভাবনা",
    balanced: "চাহিদা ও সরবরাহ প্রায় সমান",
    pdf: "PDF ডাউনলোড",
    pdfOk: "PDF তৈরি হয়েছে (ডেমো)",
    pdfOkNote: "ডেমোতে কোনো ফাইল ডাউনলোড হয় না।",
    pdfLocked: "PDF শুধু প্রিমিয়ামে",
    pdfLockedNote: "প্রিমিয়াম পাতায় প্ল্যান দেখুন।",
    opened: "খোলা",
    locked: "লক",
    never: "দাম নিশ্চিত নয় — এটি সম্ভাব্য হিসাব",
  },
  en: {
    title: "Item reports",
    sub: "Each item's prices today, likely prices and the best time to buy or sell — on one page",
    pick: "Pick an item",
    rule: "Basic can open 2 reports a week (shared with Bazar Bot)",
    cheapest: "Cheapest today",
    dearest: "Dearest today",
    source: "Best source district",
    sourceLine: (d, p, u) => `${d} · farmer gets ৳${p}/${u}`,
    outlook: "Likely price, next 7 days",
    up: "may rise",
    down: "may fall",
    flat: "about steady",
    conf: "confidence",
    buyDay: "For buyers: a good day to buy",
    sellDay: "For sellers: where and when to sell",
    demand: "Demand and supply",
    surplus: "National surplus — prices likely to stay low",
    shortage: "National shortage — prices likely to rise",
    balanced: "Demand and supply about equal",
    pdf: "Download PDF",
    pdfOk: "PDF created (demo)",
    pdfOkNote: "No file is downloaded in the demo.",
    pdfLocked: "PDF is Premium only",
    pdfLockedNote: "See the plans on the Premium page.",
    opened: "Open",
    locked: "Locked",
    never: "Not a guaranteed price — this is a likely estimate",
  },
};

function Report({ cropId, x, lang, t }) {
  const crop = cropById(cropId);
  const unit = t.units[crop.unit];
  const o = forecastExtra.outlook[cropId];
  const prices = markets.map((m) => ({ m, p: findJourney(cropId, m.id).prices.retailer })).sort((a, b) => a.p - b.p);
  const lo = prices[0];
  const hi = prices[prices.length - 1];
  const src = sourcesFor(cropId).find((s) => s.district === o.bestSource) ?? sourcesFor(cropId)[0];
  const h = heatmap[cropId];
  const net = districts.reduce((a, d) => a + h[d.id].supply - h[d.id].demand, 0) / districts.length;
  const status = net > 5 ? x.surplus : net < -5 ? x.shortage : x.balanced;
  const DirIcon = o.dir === "up" ? TrendingUp : o.dir === "down" ? TrendingDown : Minus;
  const box = "rounded-lg bg-ground p-3";
  const short = (m) => label(m, lang).split(",")[0];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5">
        <div className={`${box} bg-fair-50`}>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-muted">
            <Store size={14} aria-hidden="true" /> {x.cheapest}
          </p>
          <p className="font-display text-2xl font-extrabold text-fair">৳{num(lo.p, lang)}</p>
          <p className="text-sm font-semibold">{short(lo.m)}</p>
        </div>
        <div className={box}>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-muted">
            <Store size={14} aria-hidden="true" /> {x.dearest}
          </p>
          <p className="font-display text-2xl font-extrabold">৳{num(hi.p, lang)}</p>
          <p className="text-sm font-semibold">{short(hi.m)}</p>
        </div>
      </div>
      <div className={box}>
        <p className="flex items-center gap-1.5 text-xs font-semibold text-muted">
          <DirIcon size={14} aria-hidden="true" /> {x.outlook}
        </p>
        <p className={`font-display text-2xl font-extrabold ${o.dir === "up" ? "text-jump" : o.dir === "down" ? "text-fair" : ""}`}>
          {o.dir === "flat" ? x.flat : `${o.dir === "up" ? "+" : "−"}${num(o.pct, lang)}% ${x[o.dir]}`}
        </p>
        <p className="text-xs text-muted">
          {x.conf} {num(o.confidence, lang)}% · {x.never}
        </p>
      </div>
      <div className={box}>
        <p className="flex items-center gap-1.5 text-xs font-semibold text-muted">
          <Sprout size={14} aria-hidden="true" /> {x.source}
        </p>
        <p className="font-semibold">{x.sourceLine(label(src, lang), num(src.farmer, lang), unit)}</p>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2">
        <div className={box}>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-muted">
            <CalendarCheck size={14} aria-hidden="true" /> {x.buyDay}
          </p>
          <p className="font-display text-xl font-extrabold">{lang === "bn" ? o.buyDayBn : o.buyDayEn}</p>
        </div>
        <div className={box}>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-muted">
            <Scale size={14} aria-hidden="true" /> {x.sellDay}
          </p>
          <p className="font-display text-xl font-extrabold">
            {short(marketById(o.sellMarket))}, {lang === "bn" ? o.sellDayBn : o.sellDayEn}
          </p>
        </div>
      </div>
      <div className={box}>
        <p className="flex items-center gap-1.5 text-xs font-semibold text-muted">
          <ShoppingCart size={14} aria-hidden="true" /> {x.demand}
        </p>
        <p className="font-semibold">{status}</p>
      </div>
    </div>
  );
}

export default function Reports() {
  const { t, lang } = useLang();
  const x = useTx(TX);
  const app = useApp();
  const [sel, setSel] = useState(null);
  const [toast, setToast] = useState(null);
  const panel = useRef(null);
  const closeToast = useCallback(() => setToast(null), []);

  const pick = (id) => {
    setSel(id);
    app.open(`report:${id}`); // uses a free report if any are left
    setTimeout(() => panel.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  const open = sel && app.isOpen(`report:${sel}`);

  return (
    <div>
      <div className="mb-4 flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-tarp-600 text-white">
          <FileText size={26} aria-hidden="true" />
        </span>
        <div>
          <h1 className="font-display text-[30px] font-extrabold leading-tight sm:text-[38px]">{x.title}</h1>
          <p className="text-muted">{x.sub}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <AiBadge />
            <QuotaPill />
          </div>
          <p className="mt-1 text-sm text-muted">{x.rule}</p>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
        <div className="space-y-4">
          {CATEGORIES.map((k) => (
            <section key={k}>
              <h2 className="mb-1.5 text-sm font-bold text-muted">{t.cats[k]}</h2>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {crops
                  .filter((c) => c.cat === k)
                  .map((c) => {
                    const isOpen = app.isOpen(`report:${c.id}`);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => pick(c.id)}
                        aria-pressed={sel === c.id}
                        className={`press flex min-h-14 items-center gap-2 rounded-lg px-3 text-left font-semibold ${
                          sel === c.id ? "bg-tarp-600 text-white" : "bg-sheet ring-1 ring-hair hover:ring-tarp-500"
                        }`}
                      >
                        <CropIcon id={c.id} size={26} className="shrink-0" />
                        <span className="min-w-0 flex-1 truncate">{label(c, lang)}</span>
                        {isOpen ? <Unlock size={15} aria-label={x.opened} /> : <Lock size={15} aria-label={x.locked} className="opacity-60" />}
                      </button>
                    );
                  })}
              </div>
            </section>
          ))}
        </div>

        <section ref={panel} className={`${sheet} scroll-mt-24 p-4 sm:p-5 lg:sticky lg:top-10`} aria-live="polite">
          {!sel ? (
            <p className="flex min-h-40 items-center justify-center gap-2 text-muted">
              <FileText size={20} aria-hidden="true" /> {x.pick}
            </p>
          ) : (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold">
                  <CropIcon id={sel} size={30} /> {label(cropById(sel), lang)}
                </h2>
                <button
                  type="button"
                  onClick={() => setToast(app.premium ? { message: x.pdfOk, note: x.pdfOkNote } : { message: x.pdfLocked, note: x.pdfLockedNote })}
                  className="flex min-h-11 items-center gap-2 rounded-lg bg-ground px-3 text-sm font-bold hover:bg-tarp-50"
                >
                  <FileDown size={18} aria-hidden="true" /> {x.pdf} {!app.premium && <PremiumTag />}
                </button>
              </div>
              <Locked locked={!open} className="min-h-80">
                <Report cropId={sel} x={x} lang={lang} t={t} />
              </Locked>
            </>
          )}
        </section>
      </div>
      <Toast message={toast?.message} note={toast?.note} onClose={closeToast} />
    </div>
  );
}

