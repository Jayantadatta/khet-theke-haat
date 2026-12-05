import { useState } from "react";
import { Link } from "react-router";
import { Calculator as CalcIcon, ShoppingBasket, Tractor, MapPin, Scale, Banknote, Truck, Users, Trophy, Store, AlertTriangle, Bot } from "lucide-react";
import { useLang, num, label } from "../i18n";
import { cities, markets, marketsInCity, marketById, cropById, findJourney, fairRange, fairStatus, areas, effectiveCosts } from "../data";
import { CropPicker, StatusChip, AiBadge } from "../components/ui";
import { Tabs, NumberField, AreaSelect, useTx, field, sheet, money } from "../components/kit";

const TX = {
  bn: {
    title: "হিসাব যন্ত্র",
    sub: "কোথায় কিনলে সাশ্রয়, কত দামে বেচলে লাভ — সহজ হিসাব",
    buy: "আমি কিনব",
    sell: "আমি বেচব",
    item: "পণ্য",
    qty: "পরিমাণ",
    area: "আমার এলাকা",
    costAt: "কোন বাজারে মোট কত",
    goods: "পণ্যের দাম",
    travel: "যাতায়াত",
    total: "মোট",
    cheapest: "সবচেয়ে সাশ্রয়ী",
    save: (s, mk) => `সবচেয়ে দামি বাজারের (${mk}) চেয়ে ${s} বাঁচবে`,
    buyPrice: "আমার কেনা দাম (প্রতি একক)",
    transport: "পরিবহন খরচ (মোট)",
    labour: "শ্রমিক ও অন্যান্য খরচ (মোট)",
    target: "কোন বাজারে বেচব",
    myPrice: "যে দামে বেচতে চাই (ঐচ্ছিক)",
    myPricePh: "খালি রাখলে আজকের পাইকারি দাম",
    totalCost: "মোট খরচ",
    breakEven: "ব্রেক-ইভেন দাম",
    breakEvenSub: "এর কমে বেচলে লোকসান",
    profitAt: "আজকের পাইকারি দামে লাভ/লোকসান",
    wholesale: "পাইকারি দাম",
    profit: "লাভ",
    loss: "লোকসান",
    best: "সবচেয়ে বেশি লাভ",
    fair: "ন্যায্য দামের সীমা (খুচরা)",
    fairCheck: (p) => `আপনার দাম ৳${p}: `,
    fairWarn: "এই দামে খুচরায় গেলে 'ন্যায্যের বেশি' চিহ্ন পড়তে পারে।",
    note: "সব হিসাব আপনার ফোনেই হয়, ডেমো দাম দিয়ে। কোনো তথ্য কোথাও পাঠানো হয় না।",
    askBot: "বাজার বটকে জিজ্ঞেস করুন",
    perUnit: "প্রতি",
  },
  en: {
    title: "Calculator",
    sub: "Where to buy cheaper, what price earns a profit — simple sums",
    buy: "I will buy",
    sell: "I will sell",
    item: "Item",
    qty: "Quantity",
    area: "My area",
    costAt: "Total cost at each market",
    goods: "Goods",
    travel: "Travel",
    total: "Total",
    cheapest: "Cheapest",
    save: (s, mk) => `You save ${s} compared with the dearest market (${mk})`,
    buyPrice: "My buying price (per unit)",
    transport: "Transport cost (total)",
    labour: "Labour and other costs (total)",
    target: "Market I will sell at",
    myPrice: "Price I want to sell at (optional)",
    myPricePh: "Leave empty to use today's wholesale price",
    totalCost: "Total cost",
    breakEven: "Break-even price",
    breakEvenSub: "Selling below this is a loss",
    profitAt: "Profit or loss at today's wholesale price",
    wholesale: "Wholesale",
    profit: "Profit",
    loss: "Loss",
    best: "Best profit",
    fair: "Fair price range (retail)",
    fairCheck: (p) => `Your price ৳${p}: `,
    fairWarn: "At this price the item may be marked 'above fair' at retail.",
    note: "Every sum runs on your phone with demo prices. Nothing is sent anywhere.",
    askBot: "Ask Bazar Bot",
    perUnit: "per",
  },
};

function Buyer({ x, lang, t }) {
  const [crop, setCrop] = useState("alu");
  const [qty, setQty] = useState("5");
  const [area, setArea] = useState("dhanmondi");
  const q = Math.max(0, Number(qty) || 0);
  const unit = t.units[cropById(crop).unit];
  const rows = effectiveCosts(crop, area, q);
  const best = rows[0];
  const worst = rows[rows.length - 1];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <div className={`${sheet} space-y-4 p-4 sm:p-5`}>
        <CropPicker value={crop} onChange={setCrop} legend={x.item} />
        <NumberField id="b-qty" label={`${x.qty} (${unit})`} icon={Scale} value={qty} onChange={setQty} step={1} suffix={unit} />
        <AreaSelect id="b-area" value={area} onChange={setArea} label={x.area} areas={areas} cities={cities} lang={lang} icon={MapPin} />
      </div>
      <section className={`${sheet} p-4 sm:p-5`} aria-live="polite">
        <h2 className="font-display text-xl font-extrabold">{x.costAt}</h2>
        <ol className="mt-3 space-y-2">
          {rows.map((r, i) => (
            <li key={r.market.id} className={`rounded-lg p-3 ${i === 0 ? "bg-fair-50 ring-2 ring-fair" : "bg-ground"}`}>
              <div className="flex items-center justify-between gap-2">
                <p className="flex min-w-0 items-center gap-2 font-semibold">
                  {i === 0 && <Trophy size={17} className="shrink-0 text-fair" aria-hidden="true" />}
                  <span className="truncate">{label(r.market, lang).split(",")[0]}</span>
                </p>
                <p className="font-display text-[28px] font-extrabold leading-none">{money(r.total, lang)}</p>
              </div>
              <p className="mt-1 text-xs text-muted">
                {x.goods} ৳{num(r.price, lang)} × {num(q, lang)} = {money(r.goods, lang)} · {x.travel} ~{money(r.travel, lang)} ({num(r.km, lang)} km)
              </p>
              {i === 0 && <p className="mt-1 text-sm font-bold text-fair">{x.cheapest}</p>}
            </li>
          ))}
        </ol>
        {q > 0 && worst.total > best.total && (
          <p className="mt-3 rounded-lg bg-tarp-50 p-3 text-[15px] font-semibold text-tarp-700">
            {x.save(money(worst.total - best.total, lang), label(worst.market, lang).split(",")[0])}
          </p>
        )}
      </section>
    </div>
  );
}

function Seller({ x, lang, t }) {
  const [crop, setCrop] = useState("begun");
  const [qty, setQty] = useState("100");
  const [buy, setBuy] = useState(String(findJourney("begun", "kawran").prices.farmer));
  const [transport, setTransport] = useState("600");
  const [labour, setLabour] = useState("300");
  const [target, setTarget] = useState("kawran");
  const [mine, setMine] = useState("");
  const unitKey = cropById(crop).unit;
  const unit = t.units[unitKey];
  const q = Math.max(0, Number(qty) || 0);
  const total = (Number(buy) || 0) * q + (Number(transport) || 0) + (Number(labour) || 0);
  const be = q ? total / q : 0;
  const city = marketById(target).city;
  const rows = marketsInCity(city)
    .map((m) => {
      const ws = findJourney(crop, m.id).prices.wholesaler;
      return { m, ws, profit: (ws - be) * q };
    })
    .sort((a, b) => b.profit - a.profit);
  const best = rows[0];
  const range = fairRange(crop, city);
  const sellPrice = Number(mine) || findJourney(crop, target).prices.wholesaler;
  const status = fairStatus(sellPrice, range);
  const changeCrop = (c) => {
    setCrop(c);
    setBuy(String(findJourney(c, target).prices.farmer));
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      <div className={`${sheet} space-y-4 p-4 sm:p-5`}>
        <CropPicker value={crop} onChange={changeCrop} legend={x.item} />
        <NumberField id="s-qty" label={`${x.qty} (${unit})`} icon={Scale} value={qty} onChange={setQty} step={10} suffix={unit} />
        <NumberField id="s-buy" label={`${x.buyPrice} (৳/${unit})`} icon={Banknote} value={buy} onChange={setBuy} step={1} prefix="৳" />
        <NumberField id="s-tr" label={x.transport} icon={Truck} value={transport} onChange={setTransport} step={50} prefix="৳" />
        <NumberField id="s-lab" label={x.labour} icon={Users} value={labour} onChange={setLabour} step={50} prefix="৳" />
        <div>
          <label htmlFor="s-target" className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-muted">
            <Store size={16} aria-hidden="true" /> {x.target}
          </label>
          <select id="s-target" value={target} onChange={(e) => setTarget(e.target.value)} className={field}>
            {cities.map((c) => (
              <optgroup key={c.id} label={label(c, lang)}>
                {markets
                  .filter((m) => m.city === c.id)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {label(m, lang)}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </div>
        <NumberField id="s-mine" label={`${x.myPrice} (৳/${unit})`} icon={Banknote} value={mine} onChange={setMine} step={1} prefix="৳" />
        <p className="-mt-2 text-xs text-muted">{x.myPricePh}</p>
      </div>

      <div className="space-y-4" aria-live="polite">
        <section className="grid grid-cols-2 gap-3 rounded-xl bg-tarp-600 p-4 text-white sm:p-5">
          <div>
            <p className="text-sm font-semibold text-tarp-100">{x.totalCost}</p>
            <p className="font-display text-[30px] font-extrabold leading-tight">{money(total, lang)}</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-tarp-100">{x.breakEven}</p>
            <p className="font-display text-[30px] font-extrabold leading-tight">
              ৳{num(be.toFixed(1), lang)}
              <span className="text-base">/{unit}</span>
            </p>
            <p className="text-xs text-tarp-100">{x.breakEvenSub}</p>
          </div>
        </section>

        <section className={`${sheet} p-4 sm:p-5`}>
          <h2 className="font-display text-xl font-extrabold">{x.profitAt}</h2>
          <ul className="mt-3 space-y-2">
            {rows.map((r) => {
              const isBest = r === best && r.profit > 0;
              return (
                <li key={r.m.id} className={`rounded-lg p-3 ${isBest ? "bg-fair-50 ring-2 ring-fair" : r.m.id === target ? "bg-tarp-50" : "bg-ground"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex min-w-0 items-center gap-2 font-semibold">
                      {isBest && <Trophy size={17} className="shrink-0 text-fair" aria-hidden="true" />}
                      <span className="truncate">{label(r.m, lang).split(",")[0]}</span>
                    </p>
                    <p className={`font-display text-[26px] font-extrabold leading-none ${r.profit >= 0 ? "text-fair" : "text-jump"}`}>
                      {r.profit >= 0 ? "+" : "−"}
                      {money(Math.abs(r.profit), lang)}
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {x.wholesale} ৳{num(r.ws, lang)}/{unit} · {r.profit >= 0 ? x.profit : x.loss}
                    {isBest && <b className="ml-1 text-fair">· {x.best}</b>}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={`${sheet} space-y-2 p-4 sm:p-5`}>
          <div className="flex flex-wrap items-center gap-2">
            <AiBadge />
            <span className="text-sm">
              {x.fair}:{" "}
              <b className="font-display text-lg">
                ৳{num(range.low, lang)}–{num(range.high, lang)}
              </b>
              /{unit}
            </span>
          </div>
          <p className="flex flex-wrap items-center gap-2 text-[15px]">
            {x.fairCheck(num(sellPrice, lang))}
            <StatusChip status={status} />
          </p>
          {status.kind === "above" && (
            <p className="flex items-start gap-2 text-sm font-semibold text-jump">
              <AlertTriangle size={17} className="mt-0.5 shrink-0" aria-hidden="true" /> {x.fairWarn}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

export default function Calculator() {
  const { t, lang } = useLang();
  const x = useTx(TX);
  const [tab, setTab] = useState("buy");
  return (
    <div>
      <div className="mb-5 flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-tarp-600 text-white">
          <CalcIcon size={26} aria-hidden="true" />
        </span>
        <div>
          <h1 className="font-display text-[32px] font-extrabold leading-tight sm:text-[38px]">{x.title}</h1>
          <p className="text-base text-muted">{x.sub}</p>
        </div>
      </div>
      <Tabs
        value={tab}
        onChange={setTab}
        label={x.title}
        items={[
          { id: "buy", text: x.buy, icon: ShoppingBasket },
          { id: "sell", text: x.sell, icon: Tractor },
        ]}
      />
      <div className="mt-4">{tab === "buy" ? <Buyer x={x} lang={lang} t={t} /> : <Seller x={x} lang={lang} t={t} />}</div>
      <p className="mt-5 text-sm text-muted">{x.note}</p>
      <Link to="/bot" className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-tarp-700 hover:underline">
        <Bot size={18} aria-hidden="true" /> {x.askBot}
      </Link>
    </div>
  );
}

