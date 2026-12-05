// Shared pieces for the new screens: the free-report counter, the Premium lock, tabs and number inputs.
import { Link } from "react-router";
import { Lock, Crown, Minus, Plus, Ticket } from "lucide-react";
import { useLang, num } from "../i18n";
import { useApp, FREE_REPORTS } from "../state";

const TX = {
  bn: {
    left: (l, n) => `এই সপ্তাহে বাকি: ${n}টির মধ্যে ${l}টি`,
    unlimited: "প্রিমিয়াম: সীমাহীন রিপোর্ট",
    lockedT: "সপ্তাহের ফ্রি রিপোর্ট শেষ",
    lockedB: "বেসিকে সপ্তাহে ২টি AI বিশ্লেষণ ফ্রি। আরও দেখতে প্রিমিয়াম নিন।",
    premOnlyT: "এটি প্রিমিয়াম সুবিধা",
    premOnlyB: "পুরো বিস্তারিত দেখতে প্রিমিয়াম বা ব্যবসায়ী প্ল্যান নিন।",
    upgrade: "প্রিমিয়ামে আপগ্রেড করুন",
    premium: "প্রিমিয়াম",
    premiumB2B: "প্রিমিয়াম / B2B",
  },
  en: {
    left: (l, n) => `Left this week: ${l} of ${n}`,
    unlimited: "Premium: unlimited reports",
    lockedT: "This week's free reports are used",
    lockedB: "Basic includes 2 AI analyses a week. Get Premium to see more.",
    premOnlyT: "This is a Premium feature",
    premOnlyB: "Get the Premium or Business plan to see the full details.",
    upgrade: "Upgrade to Premium",
    premium: "Premium",
    premiumB2B: "Premium / B2B",
  },
};

export function useTx(dict) {
  const { lang } = useLang();
  return dict[lang];
}

export const sheet = "rounded-xl bg-sheet shadow-[0_1px_3px_rgba(20,30,20,0.08)]";
export const field =
  "min-h-12 w-full rounded-lg bg-sheet px-3 text-base font-semibold text-ink ring-1 ring-hair outline-none focus:ring-2 focus:ring-tarp-600";

/** "Left this week: 1 of 2" */
export function QuotaPill({ className = "" }) {
  const { lang } = useLang();
  const x = useTx(TX);
  const { left, premium } = useApp();
  return (
    <span
      className={`inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-semibold ${
        premium ? "bg-fair-50 text-fair" : left ? "bg-tarp-50 text-tarp-700" : "bg-jump-50 text-jump"
      } ${className}`}
    >
      {premium ? <Crown size={15} aria-hidden="true" /> : <Ticket size={15} aria-hidden="true" />}
      {premium ? x.unlimited : x.left(num(left, lang), num(FREE_REPORTS, lang))}
    </span>
  );
}

export function PremiumTag({ b2b = false }) {
  const x = useTx(TX);
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-ink px-2 py-0.5 text-xs font-bold text-white">
      <Crown size={13} aria-hidden="true" />
      {b2b ? x.premiumB2B : x.premium}
    </span>
  );
}

/**
 * Blur the children and show a lock card on top.
 * kind="quota": the 2 free reports are used; kind="premium": a Premium-only feature.
 */
export function Locked({ locked, kind = "quota", children, className = "" }) {
  const x = useTx(TX);
  if (!locked) return children;
  return (
    <div className={`relative ${className}`}>
      <div className="pointer-events-none select-none blur-[6px]" aria-hidden="true" inert>
        {children}
      </div>
      <div className="absolute inset-0 grid place-items-center p-3">
        <div className="max-w-xs rounded-xl bg-sheet p-4 text-center shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)] ring-1 ring-hair">
          <span className="mx-auto grid size-11 place-items-center rounded-full bg-ink text-white">
            <Lock size={22} aria-hidden="true" />
          </span>
          <p className="font-display mt-2 text-lg font-extrabold leading-tight">{kind === "quota" ? x.lockedT : x.premOnlyT}</p>
          <p className="mt-1 text-sm text-muted">{kind === "quota" ? x.lockedB : x.premOnlyB}</p>
          <Link
            to="/premium"
            className="press mt-3 flex min-h-12 items-center justify-center gap-2 rounded-lg bg-tarp-600 px-4 font-bold text-white hover:bg-tarp-700"
          >
            <Crown size={18} aria-hidden="true" /> {x.upgrade}
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Two or more big tabs with an icon each. */
export function Tabs({ value, onChange, items, label }) {
  return (
    <div role="tablist" aria-label={label} className="grid gap-1.5 rounded-xl bg-sheet p-1.5 ring-1 ring-hair" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map(({ id, text, icon: Icon }) => {
        const on = id === value;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(id)}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-lg px-2 text-base font-bold leading-tight ${
              on ? "bg-tarp-600 text-white" : "text-ink hover:bg-tarp-50"
            }`}
          >
            {Icon && <Icon size={20} aria-hidden="true" />}
            {text}
          </button>
        );
      })}
    </div>
  );
}

/** Big number input with − / + buttons (keypad-friendly). */
export function NumberField({ id, label, icon: Icon, value, onChange, step = 1, min = 0, prefix, suffix }) {
  const n = Number(value) || 0;
  const bump = (d) => onChange(String(Math.max(min, Math.round((n + d) * 100) / 100)));
  const btn = "grid size-12 shrink-0 place-items-center rounded-lg bg-ground text-ink hover:bg-tarp-50";
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-muted">
        {Icon && <Icon size={16} aria-hidden="true" />} {label}
      </label>
      <div className="flex items-center gap-1.5">
        <button type="button" className={btn} onClick={() => bump(-step)} aria-label={`− ${step}`}>
          <Minus size={20} aria-hidden="true" />
        </button>
        <div className="relative min-w-0 flex-1">
          {prefix && <span className="font-display absolute left-3 top-1/2 -translate-y-1/2 text-xl font-extrabold text-muted">{prefix}</span>}
          <input
            id={id}
            type="number"
            inputMode="decimal"
            min={min}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={`${field} font-display text-center text-2xl ${prefix ? "pl-8" : ""} ${suffix ? "pr-12" : ""}`}
          />
          {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">{suffix}</span>}
        </div>
        <button type="button" className={btn} onClick={() => bump(step)} aria-label={`+ ${step}`}>
          <Plus size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** Select for the user's area, grouped by city. */
export function AreaSelect({ id, value, onChange, label, areas, cities, lang, icon: Icon }) {
  const groups = cities.filter((c) => areas.some((a) => a.city === c.id));
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-muted">
        {Icon && <Icon size={16} aria-hidden="true" />} {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={field}>
        {groups.map((c) => (
          <optgroup key={c.id} label={c[lang]}>
            {areas
              .filter((a) => a.city === c.id)
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a[lang]}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}

/** "৳1,250" with Bangla digits in Bangla. */
export function money(v, lang) {
  return `৳${num(Math.round(v).toLocaleString("en-US"), lang)}`;
}
