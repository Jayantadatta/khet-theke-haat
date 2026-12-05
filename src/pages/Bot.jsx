import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  Bot as BotIcon, Mic, Send, Volume2, MapPin, Trophy, ArrowRight, RotateCcw, Languages, Calculator,
  ShoppingBasket, TrendingUp, Truck, Landmark, Route as RouteIcon, Wallet, Keyboard, MousePointerClick, Tractor, Store, MessageSquarePlus, Ticket,
} from "lucide-react";
import { useLang, num, label } from "../i18n";
import { effectiveCosts, areasInCity, cropById, crops, markets } from "../data";
import { understand, reply } from "../data/botBrain";
import { useApp } from "../state";
import { AiBadge, CropIcon } from "../components/ui";
import { HabitsCard } from "../components/Habits";
import { Locked, QuotaPill, useTx, field, money } from "../components/kit";

const TX = {
  bn: {
    title: "বাজার বট",
    sub: "বাজারের প্রশ্ন করুন — লিখে বা বলে",
    botLang: "বটের ভাষা",
    suggested: "এই প্রশ্নগুলো করে দেখুন",
    placeholder: "আপনার প্রশ্ন লিখুন…",
    send: "পাঠান",
    mic: "বলে প্রশ্ন করুন",
    listening: "শুনছি…",
    voiceNote: "ভয়েস প্রিভিউ (ডেমো) — কোনো শব্দ রেকর্ড হয় না",
    listen: "উত্তর শুনুন",
    playing: "শোনানো হচ্ছে (ডেমো)",
    hello: "আসসালামু আলাইকুম! আমি বাজার বট। কোন বাজারে কী দাম, কোথায় কিনলে সাশ্রয়, কবে বেচলে লাভ — জিজ্ঞেস করুন।",
    reset: "ডেমো রিসেট",
    can: "আমি যা পারি",
    canSub: "যেকোনো কার্ডে চাপ দিন — উদাহরণ প্রশ্নটা পাঠিয়ে দেব",
    howTo: ["লিখে প্রশ্ন করুন", "মাইকে বলুন", "কার্ডে চাপ দিন"],
    knows: (c, m) => `${c}টি পণ্য · ${m}টি বাজার · ঢাকা, চট্টগ্রাম, রাজশাহী`,
    deepTag: "১টি ফ্রি রিপোর্ট লাগবে",
    who: "কারা ব্যবহার করবেন",
    whoList: [
      ["ক্রেতা", "সস্তা বাজার, ন্যায্য দাম, মাসের খরচ"],
      ["কৃষক", "কবে ও কোথায় বেচলে বেশি দাম"],
      ["ব্যবসায়ী", "লাভের হিসাব, চাহিদা-সরবরাহ"],
    ],
    more: "আরও জিজ্ঞেস করুন",
    newChat: "নতুন চ্যাট",
    you: "আপনি",
    bot: "বাজার বট",
  },
  en: {
    title: "Bazar Bot",
    sub: "Ask about the market — type or speak",
    botLang: "Bot language",
    suggested: "Try these questions",
    placeholder: "Type your question…",
    send: "Send",
    mic: "Ask by voice",
    listening: "Listening…",
    voiceNote: "Voice preview (demo) — no sound is recorded",
    listen: "Listen",
    playing: "Playing (demo)",
    hello: "Hello! I am Bazar Bot. Ask me what things cost in which market, where to buy cheaper, or when to sell.",
    reset: "Reset demo",
    can: "What I can do",
    canSub: "Tap any card — I'll send its example question",
    howTo: ["Type a question", "Speak into the mic", "Tap a card"],
    knows: (c, m) => `${c} items · ${m} markets · Dhaka, Chattogram, Rajshahi`,
    deepTag: "Uses 1 free report",
    who: "Who it helps",
    whoList: [
      ["Shoppers", "Cheaper markets, fair prices, monthly spending"],
      ["Farmers", "When and where to sell for more"],
      ["Traders", "Profit sums, demand and supply"],
    ],
    more: "Ask more",
    newChat: "New chat",
    you: "You",
    bot: "Bazar Bot",
  },
};

// The best-place table speaks the bot's language, not the app's.
const BP = {
  bn: {
    area: "আপনার এলাকা",
    qty: "পরিমাণ",
    market: "বাজার",
    perUnit: "দাম",
    km: "দূরত্ব",
    travel: "যাতায়াত",
    total: "মোট খরচ",
    best: "সেরা পছন্দ",
    kmUnit: "কিমি",
    summary: (mk, t, save) => `${mk} থেকে কিনলে মোট ${t} — সবচেয়ে দামি বিকল্পের চেয়ে ${save} কম।`,
    note: "দূরত্ব ও যাতায়াত খরচ আনুমানিক (ডেমো), GPS ব্যবহার হয় না।",
    units: { kg: "কেজি", piece: "পিস", hali: "হালি" },
  },
  en: {
    area: "Your area",
    qty: "Quantity",
    market: "Market",
    perUnit: "Price",
    km: "Distance",
    travel: "Travel",
    total: "Total cost",
    best: "Best choice",
    kmUnit: "km",
    summary: (mk, t, save) => `Buying at ${mk} costs ${t} in total — ${save} less than the dearest option.`,
    note: "Distances and travel costs are estimates (demo); no GPS is used.",
    units: { kg: "kg", piece: "piece", hali: "hali" },
  },
};

function BestPlace({ cropId, qty: q0, lang }) {
  const b = BP[lang];
  const dhakaAreas = areasInCity("dhaka");
  const [area, setArea] = useState("dhanmondi");
  const [qty, setQty] = useState(q0);
  const rows = effectiveCosts(cropId, area, qty);
  const best = rows[0];
  const worst = rows[rows.length - 1];
  const unit = b.units[cropById(cropId).unit];
  return (
    <div className="mt-3 space-y-3">
      <div className="grid grid-cols-[minmax(0,1fr)_110px] gap-2">
        <label className="min-w-0">
          <span className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-muted">
            <MapPin size={13} aria-hidden="true" /> {b.area}
          </span>
          <select value={area} onChange={(e) => setArea(e.target.value)} className={`${field} min-h-11 text-sm`}>
            {dhakaAreas.map((a) => (
              <option key={a.id} value={a.id}>
                {a[lang]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-xs font-semibold text-muted">{b.qty}</span>
          <select value={qty} onChange={(e) => setQty(Number(e.target.value))} className={`${field} min-h-11 text-sm`}>
            {[1, 2, 5, 10].map((n) => (
              <option key={n} value={n}>
                {num(n, lang)} {unit}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ul className="space-y-1.5">
        {rows.map((r, i) => (
          <li key={r.market.id} className={`rounded-lg px-3 py-2 ${i === 0 ? "bg-fair-50 ring-2 ring-fair" : "bg-ground"}`}>
            <div className="flex items-center justify-between gap-2">
              <p className="flex min-w-0 items-center gap-2 font-semibold">
                {i === 0 && <Trophy size={16} className="shrink-0 text-fair" aria-hidden="true" />}
                <span className="truncate">{label(r.market, lang).split(",")[0]}</span>
              </p>
              <p className="font-display text-2xl font-extrabold leading-none">{money(r.total, lang)}</p>
            </div>
            <p className="mt-0.5 text-xs text-muted">
              {b.perUnit} ৳{num(r.price, lang)}/{unit} · {b.km} {num(r.km, lang)} {b.kmUnit} · {b.travel} ~৳{num(r.travel, lang)}
              {i === 0 && <b className="ml-1 text-fair">· {b.best}</b>}
            </p>
          </li>
        ))}
      </ul>
      <p className="text-sm font-semibold">{b.summary(label(best.market, lang).split(",")[0], money(best.total, lang), money(worst.total - best.total, lang))}</p>
      <p className="text-xs text-muted">{b.note}</p>
    </div>
  );
}

// What the bot can do. Each card sends its example question in the bot's language.
const USE_CASES = [
  { id: "best", icon: ShoppingBasket, color: "#2e7d4f", deep: true,
    bn: ["সস্তায় কোথায় কিনবেন", "দাম + দূরত্ব + যাতায়াত খরচ মিলিয়ে আপনার জন্য সেরা বাজার", "কোথা থেকে আলু কিনলে সবচেয়ে সাশ্রয়?"],
    en: ["Where to buy cheapest", "Price + distance + travel cost: the best market for you", "Where is it cheapest to buy potatoes?"] },
  { id: "forecast", icon: TrendingUp, color: "#1f5fa8",
    bn: ["দাম বাড়বে না কমবে", "আগামী ক'দিনের সম্ভাব্য দাম, কারণ ও কেনা-বেচার ভালো দিন", "এই সপ্তাহে বেগুনের দাম বাড়বে না কমবে?"],
    en: ["Will prices go up or down", "Likely prices for the next few days, why, and the best days", "Will brinjal prices go up or down this week?"] },
  { id: "sell", icon: Truck, color: "#8a6420", deep: true,
    bn: ["কোথায় বেচলে বেশি দাম", "উদ্বৃত্ত আর ঘাটতির জেলা দেখে কোথায় পাঠাবেন", "পটল কোথায় পাঠালে বেশি দাম পাব?"],
    en: ["Where to sell for more", "Surplus and shortage districts: where to send your crop", "Where should I send pointed gourd for a better price?"] },
  { id: "fair", icon: Landmark, color: "#3b4a9c",
    bn: ["ন্যায্য দাম যাচাই", "দোকানি বেশি নিচ্ছে কিনা — আজকের ন্যায্য সীমা", "কারওয়ান বাজারে আজ ন্যায্য দাম কত?"],
    en: ["Check the fair price", "Is the shop overcharging? Today's fair range", "What is the fair price at Kawran Bazar today?"] },
  { id: "journey", icon: RouteIcon, color: "#b3541e",
    bn: ["কৃষক কত পান", "ক্ষেত থেকে দোকান — কোন ধাপে কত বাড়ে", "পেঁয়াজে কৃষক কত পান, আমরা কত দিই?"],
    en: ["What the farmer gets", "Farm to shop: how much each step adds", "How much does the farmer get for onions?"] },
  { id: "spending", icon: Wallet, color: "#f07b1d", deep: true,
    bn: ["আমার বাজার খরচ", "মাসের খরচ আর সস্তা বাজার বেছে কত সাশ্রয়", "আমার মাসিক বাজার খরচ কত?"],
    en: ["My grocery spending", "This month's spending and how much you saved", "How much do I spend on groceries each month?"] },
];
const WHO_ICONS = [ShoppingBasket, Tractor, Store];

function UseCaseCard({ c, lang, onAsk, x, delay }) {
  const [title, desc, q] = c[lang];
  const Icon = c.icon;
  return (
    <button
      type="button"
      onClick={() => onAsk(q)}
      style={{ animationDelay: `${delay}ms` }}
      className="pop-in press lift group flex h-full w-full items-start gap-4 rounded-2xl bg-sheet p-4 text-left shadow-[0_1px_3px_rgba(20,30,20,0.08)] ring-1 ring-transparent hover:ring-tarp-500"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-xl text-white" style={{ background: c.color }}>
        <Icon size={24} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="font-display block text-lg font-extrabold leading-tight">{title}</span>
        <span className="mt-1 block text-sm text-muted">{desc}</span>
        <span className="mt-2.5 flex items-start gap-2 rounded-lg bg-ground px-3 py-2 text-[15px] font-semibold text-tarp-700">
          <span className="min-w-0 flex-1">“{q}”</span>
          <ArrowRight size={18} className="mt-0.5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
        {c.deep && (
          <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-ai">
            <Ticket size={13} aria-hidden="true" /> {x.deepTag}
          </span>
        )}
      </span>
    </button>
  );
}

/** Compact list of what the bot can do, shown inside a "help" answer. */
function HelpList({ lang, onAsk }) {
  return (
    <ul className="mt-3 space-y-2">
      {USE_CASES.map((c) => {
        const Icon = c.icon;
        return (
          <li key={c.id}>
            <button type="button" onClick={() => onAsk(c[lang][2])} className="press flex min-h-12 w-full items-center gap-3 rounded-lg bg-ground px-3 py-2 text-left text-sm font-semibold hover:bg-tarp-50">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg text-white" style={{ background: c.color }}>
                <Icon size={16} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">{c[lang][0]}</span>
              <ArrowRight size={16} className="shrink-0 text-tarp-700" aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Speaker({ id, playing, setPlaying, x }) {
  const on = playing === id;
  return (
    <button
      type="button"
      onClick={() => setPlaying(on ? null : id)}
      className={`mt-2 inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold ${on ? "bg-tarp-600 text-white" : "bg-tarp-50 text-tarp-700 hover:bg-tarp-100"}`}
      aria-pressed={on}
    >
      {on ? (
        <span className="eq flex h-3.5 items-end gap-1" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </span>
      ) : (
        <Volume2 size={17} aria-hidden="true" />
      )}
      {on ? x.playing : x.listen}
    </button>
  );
}

export default function Bot() {
  const { lang } = useLang();
  const x = useTx(TX);
  const app = useApp();
  const [botLang, setBotLang] = useState(lang);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState([]);
  const [typing, setTyping] = useState(false);
  const [mic, setMic] = useState(false);
  const [playing, setPlaying] = useState(null);
  const timers = useRef([]);
  const end = useRef(null);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (playing == null) return;
    const id = setTimeout(() => setPlaying(null), 3500);
    return () => clearTimeout(id);
  }, [playing]);
  useEffect(() => {
    if (msgs.length) end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, typing]);

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const bl = botLang === "bn" ? TX.bn : TX.en; // the bot's own language

  const ask = (text) => {
    const clean = text.trim();
    if (!clean || typing) return;
    // Keyword rules pick the intent and item; the answer is built from the demo data.
    const u = understand(clean);
    // Answer in the language of the question; the toggle decides only when it can't tell (e.g. "৳50?").
    const L = /[ঀ-৿]/.test(clean) ? "bn" : /[a-z]/i.test(clean) ? "en" : botLang;
    const r = reply(u, L);
    // A deep analysis uses one of the week's free reports (React state only).
    const key = u.scripted ? `bot:${u.scripted.id}` : `bot:${r.kind}:${r.crop ?? ""}`;
    const locked = r.deep ? !app.open(key) : false;
    setMsgs((m) => [...m, { id: m.length, from: "user", text: clean }]);
    setInput("");
    setTyping(true);
    later(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: m.length, from: "bot", r, locked, lang: L }]);
    }, 900);
  };

  const fakeListen = () => {
    if (mic) return;
    setMic(true);
    later(() => {
      setMic(false);
      setInput(USE_CASES[0][botLang][2]);
    }, 2000);
  };

  const answer = (m) => {
    const L = m.lang;
    const q = m.r;
    const body = (
      <div>
        <p>{q.text}</p>
        {q.kind === "best" && <BestPlace cropId={q.crop} qty={q.qty} lang={L} />}
        {q.kind === "help" && <HelpList lang={L} onAsk={ask} />}
        {q.link && (
          <Link to={q.link} className="mt-2 inline-flex min-h-10 items-center gap-1.5 font-semibold text-tarp-700 hover:underline">
            {L === "bn" ? "বিস্তারিত দেখুন" : "See details"} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
    );
    return (
      <Locked locked={m.locked && !app.premium} className="min-h-72">
        {body}
      </Locked>
    );
  };

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-6">
      <div className="min-w-0">
        {/* canopy: title, language and counter */}
        <div className="-mx-4 -mt-5 bg-tarp-600 px-4 pb-4 pt-5 text-white lg:mx-0 lg:mt-0 lg:rounded-xl lg:p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-crate text-white">
              <BotIcon size={28} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="font-display text-[28px] font-extrabold leading-tight">{x.title}</h1>
              <p className="text-sm text-tarp-100">{x.sub}</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <AiBadge />
            <QuotaPill />
            <Link to="/calculator" className="inline-flex min-h-8 items-center gap-2 rounded-md bg-sheet px-2.5 py-1 text-sm font-semibold text-tarp-700 hover:bg-tarp-50">
              <Calculator size={15} aria-hidden="true" /> {lang === "bn" ? "হিসাব যন্ত্র" : "Calculator"}
            </Link>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-tarp-100">
              <Languages size={16} aria-hidden="true" /> {x.botLang}:
            </span>
            {[
              ["bn", "বাংলা"],
              ["en", "English"],
            ].map(([id, name]) => (
              <button
                key={id}
                type="button"
                aria-pressed={botLang === id}
                onClick={() => setBotLang(id)}
                className={`min-h-10 rounded-lg px-3 text-sm font-bold ${botLang === id ? "bg-sheet text-tarp-700" : "bg-tarp-700/60 text-white hover:bg-tarp-700"}`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {msgs.length === 0 ? (
          /* first look: who I am, how to ask, what I can do */
          <section className="mt-5 space-y-6" aria-labelledby="welcome-title">
            <div className="pop-in flex items-start gap-4 rounded-2xl bg-sheet p-5 shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
              <span className="relative grid size-14 shrink-0 place-items-center rounded-2xl bg-crate text-white">
                <BotIcon size={30} aria-hidden="true" />
                <span className="absolute -bottom-1 -right-1 size-4 rounded-full bg-fair ring-[3px] ring-sheet" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id="welcome-title" className="font-display text-xl font-extrabold leading-tight">{bl.title}</h2>
                <p className="mt-1 text-[15px]">{bl.hello}</p>
                <p className="mt-2 text-sm font-semibold text-muted">{bl.knows(num(crops.length, botLang), num(markets.length, botLang))}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {[Keyboard, Mic, MousePointerClick].map((Icon, i) => (
                    <li key={i} className="inline-flex min-h-9 items-center gap-2 rounded-full bg-tarp-50 px-3 text-sm font-semibold text-tarp-700">
                      <Icon size={15} aria-hidden="true" /> {bl.howTo[i]}
                    </li>
                  ))}
                </ul>
                <Speaker id="hello" playing={playing} setPlaying={setPlaying} x={x} />
              </div>
            </div>

            <div>
              <h2 className="font-display text-2xl font-extrabold">{bl.can}</h2>
              <p className="mb-3 text-sm text-muted">{bl.canSub}</p>
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
                {USE_CASES.map((c, i) => (
                  <li key={c.id}>
                    <UseCaseCard c={c} lang={botLang} onAsk={ask} x={bl} delay={80 + i * 60} />
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="mb-3 font-display text-xl font-extrabold">{bl.who}</h2>
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-3">
                {bl.whoList.map(([who, what], i) => {
                  const Icon = WHO_ICONS[i];
                  return (
                    <li key={who} className="flex items-center gap-3 rounded-xl bg-sheet p-3.5 ring-1 ring-hair">
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-ground text-tarp-700">
                        <Icon size={20} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-bold">{who}</span>
                        <span className="block text-sm text-muted">{what}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ) : (
          /* while chatting: quick follow-ups and a way back to the start */
          <section className="mt-4" aria-labelledby="sugg">
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 id="sugg" className="text-sm font-semibold text-muted">{bl.more}</h2>
              <button type="button" onClick={() => setMsgs([])} className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-tarp-700 hover:bg-tarp-50">
                <MessageSquarePlus size={16} aria-hidden="true" /> {bl.newChat}
              </button>
            </div>
            <div className="-mx-4 flex gap-2.5 overflow-x-auto px-4 pb-2">
              {USE_CASES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => ask(c[botLang][2])}
                  className="press flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-sheet py-2 pl-2 pr-4 text-[15px] font-semibold ring-1 ring-hair hover:ring-tarp-500"
                >
                  <span className="grid size-7 place-items-center rounded-full text-white" style={{ background: c.color }}>
                    <c.icon size={15} aria-hidden="true" />
                  </span>
                  {c[botLang][0]}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* chat */}
        {msgs.length > 0 && (
        <section className="mt-4 space-y-4 rounded-xl bg-ground" aria-live="polite" aria-label={x.title}>
          {msgs.map((m) =>
            m.from === "user" ? (
              <div key={m.id} className="pop-in flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-tr-sm bg-tarp-600 px-4 py-3 text-[15px] font-semibold text-white">
                  <span className="sr-only">{x.you}: </span>
                  {m.text}
                </p>
              </div>
            ) : (
              <div key={m.id} className="pop-in flex items-start gap-2">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-crate text-white">
                  <BotIcon size={20} aria-hidden="true" />
                </span>
                <div className="w-full max-w-[85%] rounded-2xl rounded-tl-sm bg-sheet px-4 py-3 text-[15px] shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
                  <span className="sr-only">{x.bot}: </span>
                  {m.r.kind !== "help" && (
                    <p className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-muted">
                      {m.r.crop && <CropIcon id={m.r.crop} size={18} />}
                      <AiBadge />
                    </p>
                  )}
                  {answer(m)}
                  {!(m.locked && !app.premium) && <Speaker id={m.id} playing={playing} setPlaying={setPlaying} x={m.lang === "bn" ? TX.bn : TX.en} />}
                </div>
              </div>
            )
          )}
          {typing && (
            <div className="flex items-center gap-2 text-muted">
              <span className="grid size-9 place-items-center rounded-lg bg-crate text-white">
                <BotIcon size={20} aria-hidden="true" />
              </span>
              <span className="typing flex gap-1.5 rounded-2xl bg-sheet px-4 py-4" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </div>
          )}
          <div ref={end} />
        </section>
        )}

        {/* composer: sticks above the phone nav */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="sticky bottom-[72px] z-20 -mx-4 mt-4 border-t border-hair bg-ground/95 px-4 pb-2 pt-3 backdrop-blur lg:bottom-4 lg:mx-0 lg:rounded-xl lg:border-0 lg:bg-transparent lg:px-0"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fakeListen}
              aria-label={x.mic}
              className="relative grid size-14 shrink-0 place-items-center rounded-full bg-crate text-white shadow-[0_6px_18px_rgba(0,0,0,0.25)] hover:bg-[#e06d12]"
            >
              {mic && <span className="mic-ring absolute inset-0 rounded-full bg-crate" aria-hidden="true" />}
              <Mic size={28} className="relative" aria-hidden="true" />
            </button>
            <label htmlFor="bot-input" className="sr-only">
              {x.placeholder}
            </label>
            <input
              id="bot-input"
              value={mic ? x.listening : input}
              readOnly={mic}
              onChange={(e) => setInput(e.target.value)}
              placeholder={x.placeholder}
              autoComplete="off"
              className={`${field} min-h-14 flex-1 text-[15px]`}
            />
            <button type="submit" aria-label={x.send} className="grid size-14 shrink-0 place-items-center rounded-lg bg-tarp-600 text-white hover:bg-tarp-700">
              <Send size={24} aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1.5 text-center text-xs text-muted" aria-live="polite">
            {mic ? x.listening : x.voiceNote}
          </p>
        </form>
      </div>

      <aside className="mt-6 space-y-4 lg:mt-0">
        <HabitsCard compact />
        <button
          type="button"
          onClick={() => {
            app.resetDemo();
            setMsgs([]);
          }}
          className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-muted underline-offset-2 hover:underline"
        >
          <RotateCcw size={14} aria-hidden="true" /> {x.reset}
        </button>
      </aside>
    </div>
  );
}

