import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Mic, MapPin, CalendarDays, Banknote, Send, ShoppingBag, HandCoins, ArrowRight, ArrowLeft, CheckCircle2, Scale, Plus, ShieldCheck, Users } from "lucide-react";
import { useLang, num, label, shortDate } from "../i18n";
import { cities, marketsInCity, cropById, marketById, today } from "../data";
import { useApp } from "../state";
import { CropPicker, PageTitle, ROLE_COLOR, ROLE_ICON } from "../components/ui";
import { NumberField, useTx, field, sheet } from "../components/kit";

const TX = {
  bn: {
    title: "দাম জানিয়ে দিন",
    sub: "৩টি সহজ ধাপ — অথবা মাইকে চাপ দিয়ে বলুন",
    mic: "বলুন: 'বেগুন, ৭৫ টাকায় বেচলাম'",
    listening: "শুনছি…",
    heard: "বুঝেছি: বেগুন, ৭৫ টাকায় বেচেছেন",
    micNote: "ভয়েস প্রিভিউ (ডেমো) — কোনো শব্দ রেকর্ড হয় না",
    you: "আপনি",
    change: "ভূমিকা বদলান",
    step: (n) => `ধাপ ${n} / ৩`,
    s1: "আপনি কী করলেন?",
    bought: "আমি কিনেছি",
    sold: "আমি বেচেছি",
    s2: "কী আর কোথায়?",
    item: "পণ্য",
    market: "বাজার",
    qty: "পরিমাণ (ঐচ্ছিক)",
    s3: "কত দাম?",
    price: (u) => `দাম (৳/${u})`,
    pricePh: "যেমন ৭৫",
    needPrice: "১ থেকে ১০০০-এর মধ্যে দাম লিখুন",
    date: "তারিখ",
    next: "পরের ধাপ",
    back: "পেছনে",
    submit: "দাম জমা দিন",
    doneT: "ধন্যবাদ! দাম জমা হয়েছে (ডেমো)",
    summary: (role, mk, item, p, u, act, d) => `আপনি (${role}) ${mk}-এ ${item} ৳${p}/${u}-এ ${act} — ${d}`,
    actBought: "কিনেছেন",
    actSold: "বেচেছেন",
    today: "আজ",
    check: "এই দাম একই বাজারের অন্য রিপোর্টের সাথে মিলিয়ে যাচাই করা হবে।",
    another: "আরেকটি দাম দিন",
    seeList: "সব রিপোর্ট দেখুন",
  },
  en: {
    title: "Report a price",
    sub: "3 simple steps — or tap the mic and say it",
    mic: "Say: 'Brinjal, sold at 75 taka'",
    listening: "Listening…",
    heard: "Got it: brinjal, sold at 75 taka",
    micNote: "Voice preview (demo) — no sound is recorded",
    you: "You",
    change: "Switch role",
    step: (n) => `Step ${n} of 3`,
    s1: "What did you do?",
    bought: "I bought",
    sold: "I sold",
    s2: "What and where?",
    item: "Item",
    market: "Market",
    qty: "Quantity (optional)",
    s3: "What price?",
    price: (u) => `Price (৳/${u})`,
    pricePh: "e.g. 75",
    needPrice: "Enter a price between 1 and 1000",
    date: "Date",
    next: "Next",
    back: "Back",
    submit: "Submit price",
    doneT: "Thank you! Price submitted (demo)",
    summary: (role, mk, item, p, u, act, d) => `You (${role}) ${act} ${item} at ${mk} for ৳${p}/${u} — ${d}`,
    actBought: "bought",
    actSold: "sold",
    today: "today",
    check: "This price will be checked against other reports from the same market.",
    another: "Report another price",
    seeList: "See all reports",
  },
};

export default function EnterPrice() {
  const { t, lang } = useLang();
  const x = useTx(TX);
  const app = useApp();
  const blank = () => ({ action: "", crop: "begun", market: app.user.market, qty: "", price: "", date: today });
  const [form, setForm] = useState(blank);
  const [step, setStep] = useState(1);
  const [mic, setMic] = useState("idle");
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const RoleIcon = ROLE_ICON[app.role];
  const unit = t.units[cropById(form.crop).unit];

  const fakeListen = () => {
    if (mic === "listening") return;
    setMic("listening");
    setDone(null);
    timer.current = setTimeout(() => {
      // Demo: fills all three steps. No microphone or speech API is used.
      setForm({ action: "sold", crop: "begun", market: app.user.market, qty: "", price: "75", date: today });
      setStep(3);
      setMic("done");
    }, 2000);
  };

  const submit = (e) => {
    e.preventDefault();
    const p = Number(form.price);
    if (!form.price || Number.isNaN(p) || p < 1 || p > 1000) {
      setError(x.needPrice);
      return;
    }
    setError("");
    const r = { role: app.role, action: form.action, crop: form.crop, market: form.market, price: p, date: form.date, time: lang === "bn" ? "এইমাত্র" : "just now", mine: true };
    app.addReport(r); // stays in this browser tab only
    setDone(r);
  };

  const restart = () => {
    setForm(blank());
    setStep(1);
    setMic("idle");
    setDone(null);
  };

  const big = (on) =>
    `press flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl px-3 text-lg font-extrabold ${on ? "bg-tarp-600 text-white" : "bg-ground hover:bg-tarp-50"}`;

  return (
    <div>
      <PageTitle title={x.title} sub={x.sub} />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start">
        <section className="flex flex-col items-center gap-3 rounded-xl bg-tarp-600 px-5 py-6 text-center text-white lg:sticky lg:top-10">
          <button
            type="button"
            onClick={fakeListen}
            aria-label={x.mic}
            className="relative grid size-24 place-items-center rounded-full bg-crate text-white shadow-[0_6px_18px_rgba(0,0,0,0.3)] hover:bg-[#e06d12]"
          >
            {mic === "listening" && <span className="mic-ring absolute inset-0 rounded-full bg-crate" aria-hidden="true" />}
            <Mic size={44} className="relative" aria-hidden="true" />
          </button>
          <p className="font-display text-xl font-extrabold leading-snug" aria-live="polite">
            {mic === "listening" ? x.listening : mic === "done" ? x.heard : x.mic}
          </p>
          <p className="text-xs text-tarp-100">{x.micNote}</p>
        </section>

        <div className="space-y-3">
          {/* role comes from the profile */}
          <div className="flex items-center gap-3 rounded-xl bg-sheet p-3 shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg text-white" style={{ background: ROLE_COLOR[app.role] }}>
              <RoleIcon size={20} aria-hidden="true" />
            </span>
            <p className="min-w-0 flex-1 font-semibold">
              {x.you}: {t.roles[app.role]}
            </p>
            <Link to="/dashboard" className="min-h-10 content-center text-sm font-semibold text-tarp-700 hover:underline">
              {x.change}
            </Link>
          </div>

          {done ? (
            <section className={`${sheet} space-y-3 p-5`} aria-live="polite">
              <p className="flex items-center gap-2 font-display text-xl font-extrabold text-fair">
                <CheckCircle2 size={24} aria-hidden="true" /> {x.doneT}
              </p>
              <div className="rounded-lg bg-ground p-4">
                <p className="text-lg font-semibold leading-snug">
                  {x.summary(
                    t.roles[done.role],
                    label(marketById(done.market), lang).split(",")[0],
                    label(cropById(done.crop), lang),
                    num(done.price, lang),
                    t.units[cropById(done.crop).unit],
                    done.action === "bought" ? x.actBought : x.actSold,
                    done.date === today ? `${x.today}, ${shortDate(done.date, lang)}` : shortDate(done.date, lang)
                  )}
                </p>
              </div>
              <p className="flex items-start gap-2 text-sm text-muted">
                <ShieldCheck size={17} className="mt-0.5 shrink-0" aria-hidden="true" /> {x.check}
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={restart} className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-tarp-600 px-4 font-bold text-white hover:bg-tarp-700">
                  <Plus size={20} aria-hidden="true" /> {x.another}
                </button>
                <Link to="/traders#reports" className="flex min-h-12 items-center gap-2 rounded-lg bg-ground px-4 font-semibold hover:bg-tarp-50">
                  <Users size={18} aria-hidden="true" /> {x.seeList}
                </Link>
              </div>
            </section>
          ) : (
            <form onSubmit={submit} className={`${sheet} space-y-5 p-4 sm:p-6`} noValidate>
              <ol className="grid grid-cols-3 gap-2.5" aria-label={x.step(step)}>
                {[1, 2, 3].map((n) => (
                  <li key={n} className={`h-2 rounded-full ${n <= step ? "bg-tarp-600" : "bg-hair"}`} />
                ))}
              </ol>
              <p className="text-sm font-semibold text-muted">{x.step(num(step, lang))}</p>

              {step === 1 && (
                <fieldset>
                  <legend className="font-display mb-3 text-2xl font-extrabold">{x.s1}</legend>
                  <div className="grid grid-cols-2 gap-3">
                    <button type="button" aria-pressed={form.action === "bought"} onClick={() => set("action", "bought")} className={big(form.action === "bought")}>
                      <ShoppingBag size={34} aria-hidden="true" /> {x.bought}
                    </button>
                    <button type="button" aria-pressed={form.action === "sold"} onClick={() => set("action", "sold")} className={big(form.action === "sold")}>
                      <HandCoins size={34} aria-hidden="true" /> {x.sold}
                    </button>
                  </div>
                </fieldset>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-extrabold">{x.s2}</h2>
                  <CropPicker value={form.crop} onChange={(v) => set("crop", v)} legend={x.item} />
                  <div>
                    <label htmlFor="e-market" className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-muted">
                      <MapPin size={16} aria-hidden="true" /> {x.market}
                    </label>
                    <select id="e-market" value={form.market} onChange={(e) => set("market", e.target.value)} className={field}>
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
                  <NumberField id="e-qty" label={`${x.qty} (${unit})`} icon={Scale} value={form.qty} onChange={(v) => set("qty", v)} suffix={unit} />
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <h2 className="font-display text-2xl font-extrabold">{x.s3}</h2>
                  <div>
                    <label htmlFor="e-price" className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-muted">
                      <Banknote size={16} aria-hidden="true" /> {x.price(unit)}
                    </label>
                    <div className="relative">
                      <span className="font-display absolute left-4 top-1/2 -translate-y-1/2 text-3xl font-extrabold text-muted">৳</span>
                      <input
                        id="e-price"
                        type="number"
                        inputMode="numeric"
                        min="1"
                        max="1000"
                        value={form.price}
                        onChange={(e) => set("price", e.target.value)}
                        placeholder={x.pricePh}
                        aria-invalid={!!error}
                        aria-describedby={error ? "e-price-err" : undefined}
                        className={`${field} font-display min-h-16 pl-11 text-4xl ${error ? "ring-2 ring-jump" : ""}`}
                      />
                    </div>
                    {error && (
                      <p id="e-price-err" className="mt-1.5 text-sm font-semibold text-jump">
                        {error}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="e-date" className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-muted">
                      <CalendarDays size={16} aria-hidden="true" /> {x.date}
                    </label>
                    <input id="e-date" type="date" value={form.date} max={today} onChange={(e) => set("date", e.target.value)} className={field} />
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                {step > 1 && (
                  <button type="button" onClick={() => setStep(step - 1)} className="flex min-h-14 items-center gap-2 rounded-lg bg-ground px-4 font-semibold hover:bg-tarp-50">
                    <ArrowLeft size={20} aria-hidden="true" /> {x.back}
                  </button>
                )}
                {step < 3 ? (
                  <button
                    type="button"
                    disabled={step === 1 && !form.action}
                    onClick={() => setStep(step + 1)}
                    className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-lg bg-tarp-600 text-lg font-bold text-white hover:bg-tarp-700 disabled:opacity-40"
                  >
                    {x.next} <ArrowRight size={20} aria-hidden="true" />
                  </button>
                ) : (
                  <button type="submit" className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-lg bg-tarp-600 text-lg font-bold text-white hover:bg-tarp-700">
                    <Send size={22} aria-hidden="true" /> {x.submit}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
