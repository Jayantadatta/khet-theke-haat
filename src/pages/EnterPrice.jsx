import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, MapPin, CalendarDays, Banknote, Send } from "lucide-react";
import { useLang, label } from "../i18n";
import { cities, marketsInCity, cropById, today } from "../data";
import { CropPicker, PageTitle, ROLE_COLOR, ROLE_ICON, Toast } from "../components/ui";

const ROLES = ["farmer", "aratdar", "wholesaler", "retailer", "consumer"];
const EMPTY = { role: "farmer", crop: "begun", market: "kawran", price: "", date: today };
// What the demo "voice input" fills in. No microphone or speech API is used.
const VOICE_DEMO = { role: "farmer", crop: "begun", market: "kawran", price: "30", date: today };

export default function EnterPrice() {
  const { t, lang } = useLang();
  const [form, setForm] = useState(EMPTY);
  const [mic, setMic] = useState("idle"); // idle | listening | done
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const fakeListen = () => {
    if (mic === "listening") return;
    setMic("listening");
    setError("");
    timer.current = setTimeout(() => {
      setForm(VOICE_DEMO);
      setMic("done");
    }, 1600);
  };

  const submit = (e) => {
    e.preventDefault();
    const p = Number(form.price);
    if (!form.price || Number.isNaN(p) || p < 1 || p > 1000) {
      setError(t.enter.needPrice);
      return;
    }
    // Static mockup: nothing is sent anywhere.
    setError("");
    setToast({ message: t.enter.success, note: t.enter.successNote });
    setForm(EMPTY);
    setMic("idle");
  };
  const closeToast = useCallback(() => setToast(null), []);

  const field =
    "min-h-12 w-full rounded-lg bg-sheet px-3 text-base font-semibold ring-1 ring-hair outline-none focus:ring-2 focus:ring-tarp-600";

  return (
    <div>
      <PageTitle title={t.enter.title} sub={t.enter.sub} />

      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start">
        {/* the screen's one reversed plate: mock voice input */}
        <section className="flex flex-col items-center gap-3 rounded-xl bg-tarp-600 px-5 py-6 text-center text-white lg:sticky lg:top-10">
          <button
            type="button"
            onClick={fakeListen}
            aria-label={t.enter.micLabel}
            className="relative grid size-24 place-items-center rounded-full bg-crate text-white shadow-[0_6px_18px_rgba(0,0,0,0.3)] hover:bg-[#e06d12]"
          >
            {mic === "listening" && <span className="mic-ring absolute inset-0 rounded-full bg-crate" aria-hidden="true" />}
            <Mic size={44} className="relative" aria-hidden="true" />
          </button>
          <p className="font-display text-xl font-extrabold leading-snug" aria-live="polite">
            {mic === "listening" ? t.enter.micListening : mic === "done" ? t.enter.micDone : t.enter.micLabel}
          </p>
          <p className="text-xs text-tarp-100">{t.enter.micNote}</p>
        </section>

        <form onSubmit={submit} className="space-y-6 rounded-xl bg-sheet p-4 shadow-[0_1px_3px_rgba(20,30,20,0.08)] sm:p-6" noValidate>
          <p className="text-sm font-semibold text-muted">{t.enter.or}</p>
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-semibold text-muted">{t.enter.role}</legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {ROLES.map((r) => {
                const Icon = ROLE_ICON[r];
                const active = form.role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set("role", r)}
                    className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-lg px-1 text-sm font-semibold leading-tight ${
                      active ? "bg-tarp-600 text-white" : "bg-ground text-ink hover:bg-tarp-50"
                    }`}
                  >
                    <span
                      className="grid size-9 place-items-center rounded-md text-white"
                      style={{ background: ROLE_COLOR[r] }}
                    >
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    {t.roles[r]}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <CropPicker value={form.crop} onChange={(v) => set("crop", v)} legend={t.enter.crop} />

          <div>
            <label htmlFor="e-market" className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-muted">
              <MapPin size={16} aria-hidden="true" /> {t.enter.market}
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="e-price" className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-muted">
                <Banknote size={16} aria-hidden="true" /> {t.enter.price(t.units[cropById(form.crop).unit])}
              </label>
              <div className="relative">
                <span className="font-display absolute left-3 top-1/2 -translate-y-1/2 text-2xl font-extrabold text-muted">৳</span>
                <input
                  id="e-price"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="1000"
                  value={form.price}
                  onChange={(e) => set("price", e.target.value)}
                  placeholder={t.enter.pricePh}
                  aria-invalid={!!error}
                  aria-describedby={error ? "e-price-err" : undefined}
                  className={`${field} font-display pl-9 text-2xl ${error ? "ring-2 ring-jump" : ""}`}
                />
              </div>
              {error && (
                <p id="e-price-err" className="mt-1.5 text-sm font-semibold text-jump">
                  {error}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="e-date" className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-muted">
                <CalendarDays size={16} aria-hidden="true" /> {t.enter.date}
              </label>
              <input id="e-date" type="date" value={form.date} max={today} onChange={(e) => set("date", e.target.value)} className={field} />
            </div>
          </div>

          <button
            type="submit"
            className="flex min-h-14 w-full items-center justify-center gap-2 rounded-lg bg-tarp-600 text-lg font-bold text-white hover:bg-tarp-700"
          >
            <Send size={22} aria-hidden="true" />
            {t.enter.submit}
          </button>
        </form>
      </div>

      <Toast message={toast?.message} note={toast?.note} onClose={closeToast} />
    </div>
  );
}
