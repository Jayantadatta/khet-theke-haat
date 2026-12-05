import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Bot as BotIcon, Mic, Send, Volume2, MapPin, Trophy, ArrowRight, RotateCcw, Languages, Calculator } from "lucide-react";
import { useLang, num, label } from "../i18n";
import { botDemo, effectiveCosts, areasInCity, cropById } from "../data";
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
          <span className="mb-1 flex items-center gap-1 text-xs font-semibold text-muted">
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
              <p className="flex min-w-0 items-center gap-1.5 font-semibold">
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
        <span className="eq flex h-3.5 items-end gap-0.5" aria-hidden="true">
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
  const qs = botDemo.questions;

  const ask = (text) => {
    const clean = text.trim();
    if (!clean) return;
    const norm = (s) => s.replace(/[?？।\s]/g, "").toLowerCase();
    const q = qs.find((k) => norm(k.bn) === norm(clean) || norm(k.en) === norm(clean));
    // A deep analysis uses one of the week's free reports (React state only).
    const locked = q?.deep ? !app.open(`bot:${q.id}`) : false;
    setMsgs((m) => [...m, { id: m.length, from: "user", text: clean }]);
    setInput("");
    setTyping(true);
    later(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: m.length, from: "bot", q, locked, lang: botLang }]);
    }, 900);
  };

  const fakeListen = () => {
    if (mic) return;
    setMic(true);
    later(() => {
      setMic(false);
      const q = qs.find((k) => k.id === botDemo.voiceQuestion);
      setInput(q[botLang]);
    }, 2000);
  };

  const answer = (m) => {
    const L = m.lang;
    if (!m.q) return <p>{botDemo.fallback[L]}</p>;
    const q = m.q;
    const text = L === "bn" ? q.answerBn : q.answerEn;
    const body = (
      <div>
        <p>{text}</p>
        {q.kind === "best" && <BestPlace cropId={q.crop} qty={q.qty} lang={L} />}
        {q.link && (
          <Link to={q.link} className="mt-2 inline-flex min-h-10 items-center gap-1 font-semibold text-tarp-700 hover:underline">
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
            <Link to="/calculator" className="inline-flex min-h-8 items-center gap-1.5 rounded-md bg-sheet px-2.5 py-1 text-sm font-semibold text-tarp-700 hover:bg-tarp-50">
              <Calculator size={15} aria-hidden="true" /> {lang === "bn" ? "হিসাব যন্ত্র" : "Calculator"}
            </Link>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="flex items-center gap-1 text-sm font-semibold text-tarp-100">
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

        {/* suggested questions */}
        <section className="mt-4" aria-labelledby="sugg">
          <h2 id="sugg" className="mb-2 text-sm font-semibold text-muted">
            {x.suggested}
          </h2>
          <div className="flex flex-wrap gap-2">
            {qs.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => ask(q[botLang])}
                className="press min-h-11 rounded-full bg-sheet px-4 py-2 text-left text-[15px] font-semibold ring-1 ring-hair hover:ring-tarp-500"
              >
                {q[botLang]}
              </button>
            ))}
          </div>
        </section>

        {/* chat */}
        <section className="mt-4 space-y-3 rounded-xl bg-ground" aria-live="polite" aria-label={x.title}>
          <div className="flex items-start gap-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-crate text-white">
              <BotIcon size={20} aria-hidden="true" />
            </span>
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-sheet px-4 py-3 text-[15px] shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
              <p>{botLang === "bn" ? TX.bn.hello : TX.en.hello}</p>
              <Speaker id="hello" playing={playing} setPlaying={setPlaying} x={x} />
            </div>
          </div>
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
                  {m.q && (
                    <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-muted">
                      {m.q.crop && <CropIcon id={m.q.crop} size={18} />}
                      <AiBadge />
                    </p>
                  )}
                  {answer(m)}
                  {!(m.locked && !app.premium) && <Speaker id={m.id} playing={playing} setPlaying={setPlaying} x={x} />}
                </div>
              </div>
            )
          )}
          {typing && (
            <div className="flex items-center gap-2 text-muted">
              <span className="grid size-9 place-items-center rounded-lg bg-crate text-white">
                <BotIcon size={20} aria-hidden="true" />
              </span>
              <span className="typing flex gap-1 rounded-2xl bg-sheet px-4 py-4" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </div>
          )}
          <div ref={end} />
        </section>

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
          className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-muted underline-offset-2 hover:underline"
        >
          <RotateCcw size={14} aria-hidden="true" /> {x.reset}
        </button>
      </aside>
    </div>
  );
}

