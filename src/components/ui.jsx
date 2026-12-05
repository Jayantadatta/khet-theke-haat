import { Sparkles, Tractor, Warehouse, Truck, Store, ShoppingBasket, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useLang, label, num } from "../i18n";
import { crops, CATEGORIES, crateUnit } from "../data";

export const ROLE_ICON = {
  farmer: Tractor,
  aratdar: Warehouse,
  wholesaler: Truck,
  retailer: Store,
  consumer: ShoppingBasket,
};

/** One flat colour per role, used for crates, dots and selected states everywhere. */
export const ROLE_COLOR = {
  farmer: "var(--color-farmer)",
  aratdar: "var(--color-aratdar)",
  wholesaler: "var(--color-wholesaler)",
  retailer: "var(--color-retailer)",
  consumer: "var(--color-consumer)",
};

/* Authored crop icons: flat fills, one outline weight. */
const CROP_PATHS = {
  begun: (
    <>
      <path d="M8.2 9.6c2.6-2.4 7.6-1.3 9.6 2.4 2 3.8.4 8.4-3.2 9.6-3.9 1.3-8.3-1-9.2-5-.5-2.6.8-5.1 2.8-7z" fill="#5b2a86" />
      <path d="M6.6 8.4c1.6-1.9 4.6-2.3 6.4-.9-1.2.3-2.1 1.1-2.5 2.2-1.2-.9-2.8-1.3-3.9-1.3z" fill="#3f8a3f" />
      <path d="M8.7 7.6c-.6-2.2.2-4.1 1.9-5.2" stroke="#2f6b30" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </>
  ),
  peyaj: (
    <>
      <path d="M12 6.5c3.9 2.6 7 5.2 7 9 0 3.4-3.1 5.6-7 5.6s-7-2.2-7-5.6c0-3.8 3.1-6.4 7-9z" fill="#b8405e" />
      <path d="M12 7.5c-1.2 3-1.6 8.2 0 13.5M12 7.5c1.2 3 1.6 8.2 0 13.5" stroke="#8c2a45" strokeWidth="1" fill="none" />
      <path d="M12 6.8V2.6M10.3 3.6 12 6.4l1.7-2.8" stroke="#3f8a3f" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <path d="M10 21.4h4" stroke="#8c6a3a" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  kachamorich: (
    <>
      <path d="M7.4 7.2c2.6 0 3.3 2.6 4.3 6 1.1 3.6 3.2 6.2 7.6 7.4-5.6 1.6-11.2-1.1-12.8-6.3-.8-2.8-.4-5.6.9-7.1z" fill="#2e8b3a" />
      <path d="M5.6 7.6c.6-1.6 2.4-2.3 3.9-1.7-1 .2-1.6.8-2 1.6" fill="#1f6b2a" />
      <path d="M7.2 6.2c0-1.8.9-3.2 2.4-3.8" stroke="#1f6b2a" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </>
  ),
  alu: (
    <>
      <path d="M5 12.6c-.4-3.8 2.6-6.6 6.8-6.9 4.4-.3 7.6 2.1 7.9 5.6.4 4-2.8 6.9-7.1 7.2-4.1.3-7.2-2.2-7.6-5.9z" fill="#c49a5a" />
      <circle cx="9.4" cy="10.6" r=".9" fill="#8c6a3a" />
      <circle cx="14.6" cy="13.8" r=".9" fill="#8c6a3a" />
      <circle cx="11.2" cy="15.4" r=".7" fill="#8c6a3a" />
    </>
  ),
  tomato: (
    <>
      <circle cx="12" cy="13.6" r="7.6" fill="#d9362b" />
      <path d="M12 6.4 13.4 4.2l.4 2.8 2.6-.9-1.6 2.3M12 6.4 10.6 4.2l-.4 2.8-2.6-.9 1.6 2.3" fill="#3f8a3f" stroke="#2f6b30" strokeWidth=".8" strokeLinejoin="round" />
      <path d="M8.6 11.2c.6-1 1.6-1.6 2.6-1.8" stroke="#f3a29b" strokeWidth="1.2" strokeLinecap="round" fill="none" />
    </>
  ),
  fulkopi: (
    <>
      <path d="M3.5 14c1.5-2 4-2.4 5.5-1.2L12 20l3-7.2c1.5-1.2 4-.8 5.5 1.2-1 4.4-4.4 7.3-8.5 7.3S4.5 18.4 3.5 14z" fill="#4f9a4a" />
      <circle cx="9" cy="10" r="3.4" fill="#f4efdc" />
      <circle cx="15" cy="10" r="3.4" fill="#f4efdc" />
      <circle cx="12" cy="7.2" r="3.4" fill="#fbf7ea" />
      <circle cx="12" cy="12" r="3" fill="#efe7cc" />
    </>
  ),
  lau: (
    <>
      <path d="M10 3.5c2.4 0 3.2 2 3.2 4.4 0 1.6 1 2.6 2.5 3.8 2 1.6 3.3 3.4 3.3 5.6 0 2.8-2.4 4.7-5.6 4.7-3.6 0-6-2.3-6-5.4 0-2 .9-3.4 1-5.2.1-2.6-1.2-3.2-.5-5.4.3-1.2 1-2.5 2.1-2.5z" fill="#8cc26a" />
      <path d="M12 14.5c.8 2 2.6 3.4 4.6 3.6" stroke="#5e9a45" strokeWidth="1.1" strokeLinecap="round" fill="none" />
      <path d="M10.3 3.6c-.2-1 .2-1.8 1-2.2" stroke="#2f6b30" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </>
  ),
  potol: (
    <>
      <path d="M4 13.5c1.6-4.2 6.6-6.6 11-5.4 3 .8 4.8 2.6 5 4.4-1.6 4-6.6 6.2-11 5-2.6-.7-4.4-2.2-5-4z" fill="#3f8f3a" />
      <path d="M7 12.4c3-1.4 7-1.6 10.5-.2M7.6 15c3 .4 6.6-.2 9.6-1.6" stroke="#b7dc8f" strokeWidth="1.1" strokeLinecap="round" fill="none" />
      <path d="M19.8 12.2 22 11" stroke="#2f6b30" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  rosun: (
    <>
      <path d="M12 5c4.6 2.8 7.4 5.6 7.4 9.2 0 3.6-3.3 6.3-7.4 6.3s-7.4-2.7-7.4-6.3C4.6 10.6 7.4 7.8 12 5z" fill="#f3ece0" stroke="#c9b89a" strokeWidth="1" />
      <path d="M12 6v14.4M8.4 9.4c-1 3-1 7 .8 10.4M15.6 9.4c1 3 1 7-.8 10.4" stroke="#c9b89a" strokeWidth="1" fill="none" />
      <path d="M12 5V2.4" stroke="#9c8a63" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  ada: (
    <>
      <path d="M3.5 14.5c0-2.2 2-3.4 4-3 .4-2.4 2.6-3.6 4.6-2.8 1.4-1.6 4-1.4 5 .4 2.2 0 3.6 1.8 3.2 3.8-.4 2-2.2 2.8-3.8 2.4-.6 2.2-3 3-4.8 2-1.6 1.4-4 1.2-5-.4-1.8.2-3.2-.8-3.2-2.4z" fill="#d9b072" />
      <path d="M8 12.4c.8.6 1.2 1.6 1 2.6M13 9.6c.6.8.8 1.8.4 2.8M17 10.6c-.4.8-.4 1.8.2 2.6" stroke="#a57c3f" strokeWidth="1.1" strokeLinecap="round" fill="none" />
    </>
  ),
  chal: (
    <>
      <path d="M3.5 12.5h17c-.4 4.6-4 8-8.5 8s-8.1-3.4-8.5-8z" fill="#8a6420" />
      <path d="M3.5 12.5h17" stroke="#6b4c16" strokeWidth="1.2" />
      <path d="M6 12.3c.6-3 3-5 6-5s5.4 2 6 5" fill="#f7f3e6" />
      <path d="M9 9.6l.8.4M12 8.4l.2.8M14.6 9.4l-.6.6M10.6 11.2l.8-.2M13.8 11.2l.8.2" stroke="#d8ceb0" strokeWidth="1" strokeLinecap="round" />
    </>
  ),
  dal: (
    <>
      <path d="M3.5 12.5h17c-.4 4.6-4 8-8.5 8s-8.1-3.4-8.5-8z" fill="#3b4a9c" />
      <path d="M3.5 12.5h17" stroke="#2b3778" strokeWidth="1.2" />
      <path d="M6 12.3c.6-3 3-5 6-5s5.4 2 6 5" fill="#e8743b" />
      <circle cx="9.6" cy="10.2" r=".9" fill="#c85a24" />
      <circle cx="12.6" cy="9" r=".9" fill="#c85a24" />
      <circle cx="14.6" cy="10.8" r=".9" fill="#c85a24" />
    </>
  ),
  rui: (
    <>
      <path d="M2.8 12c2.6-3.6 6.6-5.4 10.6-5 3 .3 5 1.8 6.4 3.6L22 8v8l-2.2-2.6c-1.4 1.8-3.4 3.3-6.4 3.6-4 .4-8-1.4-10.6-5z" fill="#8d9aa6" />
      <path d="M2.8 12c2.6 3.6 6.6 5.4 10.6 5 3-.3 5-1.8 6.4-3.6" fill="#c9cfd4" />
      <path d="M9 8.6c.8 2 .8 4.8 0 6.8" stroke="#6c7884" strokeWidth="1" fill="none" />
      <circle cx="6" cy="11" r="1" fill="#1c1c1a" />
      <path d="M12 9.6l1.2 1.2M14.4 9.6l1.2 1.2M12 12.4l1.2 1.2M14.4 12.4l1.2 1.2" stroke="#6c7884" strokeWidth=".9" strokeLinecap="round" />
    </>
  ),
  dim: (
    <>
      <ellipse cx="9" cy="13.4" rx="5" ry="6.4" fill="#f3e2c4" stroke="#c9a876" strokeWidth="1" />
      <ellipse cx="15.6" cy="14.4" rx="4.6" ry="5.8" fill="#e9c99a" stroke="#b98c55" strokeWidth="1" />
      <path d="M7 10c.4-1 1.1-1.6 2-1.9" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" fill="none" />
    </>
  ),
  murgi: (
    <>
      <path d="M8.5 9.5c2.6-3 7.4-3.4 10.4-.6 2.6 2.4 2.6 6.4 0 8.6-2.6 2.2-6.8 2.4-9.6.6l-3.6 3.4-1.6-1.6 3.2-3.6c-1.4-2-1.2-4.8 1.2-6.8z" fill="#d9894a" />
      <path d="M11.6 9.4c2.2-1.2 5-1 6.6.6" stroke="#f2b47a" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <circle cx="4.6" cy="20" r="1.8" fill="#f6efe2" stroke="#c9b89a" strokeWidth=".9" />
    </>
  ),
};

export function CropIcon({ id, size = 24, className = "" }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true">
      {CROP_PATHS[id]}
    </svg>
  );
}

/** Every AI feature in this mockup carries this label. */
export function AiBadge() {
  const { t } = useLang();
  return (
    <span className="inline-flex items-center gap-2 rounded-md bg-ai-50 px-2.5 py-1 text-sm font-semibold text-ai">
      <Sparkles size={15} aria-hidden="true" />
      {t.aiPreview}
    </span>
  );
}

export function PageTitle({ title, sub, children }) {
  return (
    <div className="mb-5">
      <h1 className="font-display text-[32px] font-extrabold leading-tight text-ink sm:text-[38px]">{title}</h1>
      {sub && <p className="mt-1 max-w-[60ch] text-base text-muted">{sub}</p>}
      {children}
    </div>
  );
}

/**
 * Item picker: category tabs, then a grid of authored icons. Selected = tarp blue fill.
 * `items` limits the choice (e.g. only items that have a forecast).
 */
export function CropPicker({ value, onChange, legend, tone = "light", items = crops }) {
  const { t, lang } = useLang();
  const onTarp = tone === "tarp";
  const cats = CATEGORIES.filter((k) => items.some((c) => c.cat === k));
  const current = items.find((c) => c.id === value)?.cat ?? cats[0];
  const [cat, setCat] = useState(current);
  useEffect(() => {
    setCat(current);
  }, [current]);
  const shown = items.filter((c) => c.cat === cat);
  return (
    <fieldset className="min-w-0">
      {legend && (
        <legend className={`mb-2 text-sm font-semibold ${onTarp ? "text-tarp-100" : "text-muted"}`}>{legend}</legend>
      )}
      {cats.length > 1 && (
        <div className="-mx-1 mb-2 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label={legend}>
          {cats.map((k) => {
            const on = k === cat;
            return (
              <button
                key={k}
                type="button"
                aria-pressed={on}
                onClick={() => setCat(k)}
                className={`min-h-10 shrink-0 rounded-full px-3.5 text-sm font-bold ${
                  on
                    ? onTarp
                      ? "bg-crate text-ink"
                      : "bg-ink text-white"
                    : onTarp
                      ? "bg-tarp-700/70 text-white hover:bg-tarp-700"
                      : "bg-sheet text-ink ring-1 ring-hair hover:ring-tarp-500"
                }`}
              >
                {t.cats[k]}
              </button>
            );
          })}
        </div>
      )}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-2.5">
        {shown.map((c) => {
          const active = c.id === value;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(c.id)}
              className={`flex min-h-[74px] flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-1.5 text-[13px] font-semibold leading-tight ${
                active
                  ? onTarp
                    ? "bg-sheet text-tarp-700 shadow-[0_2px_6px_rgba(0,0,0,0.25)]"
                    : "bg-tarp-600 text-white"
                  : onTarp
                    ? "bg-tarp-700/60 text-white hover:bg-tarp-700"
                    : "bg-sheet text-ink ring-1 ring-hair hover:ring-tarp-500"
              }`}
            >
              <span className={`grid size-8 place-items-center rounded-full ${active && !onTarp ? "bg-white" : onTarp ? "bg-white/90" : ""}`}>
                <CropIcon id={c.id} size={26} />
              </span>
              <span className="w-full truncate text-center">{label(c, lang)}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/**
 * The signature: the price as a pile of crates. Each column is one step of the chain;
 * every hand's crates sit in its own colour on top of what it bought.
 */
export function CrateYard({ journey: j, compact = false, animKey }) {
  const { t, lang } = useLang();
  const unit = crateUnit(j.prices.retailer);
  // crate height lives in CSS so phones get shorter crates than wider screens
  const crateClass = compact ? "[--crate-h:13px]" : "[--crate-h:12px] sm:[--crate-h:18px]";
  return (
    <figure className="m-0" role="img" aria-label={t.yard.aria(num(j.prices.farmer, lang), num(j.prices.retailer, lang), num(j.totalPct, lang))}>
      <div key={animKey} className="grid grid-cols-4 items-end gap-2 border-b-[3px] border-bamboo px-1 sm:gap-4">
        {j.steps.map((s, i) => {
          const jump = i > 0 ? j.jumps[i - 1] : null;
          const hot = jump && i - 1 === j.biggest;
          // the pile under step i: farmer's base, then each later hand's addition
          const parts = j.steps.slice(0, i + 1).map((p, k) => ({
            role: p.role,
            amount: k === 0 ? p.price : p.price - j.steps[k - 1].price,
            hot: k === i && hot,
          }));
          return (
            <div key={s.role} className="flex flex-col items-center">
              <span className={`font-display font-extrabold leading-none ${compact ? "text-[22px]" : "text-[28px] sm:text-[34px]"}`}>
                ৳{num(s.price, lang)}
              </span>
              <span className={`mb-1.5 mt-0.5 text-xs font-bold ${hot ? "text-jump" : jump ? "text-muted" : "text-transparent"}`}>
                {jump ? `+${num(jump.pct, lang)}%` : "·"}
              </span>
              <div
                className={`relative flex w-full max-w-[64px] flex-col-reverse overflow-hidden rounded-t-[3px] ${crateClass}`}
              >
                {parts.map((p, k) => (
                  <div
                    key={p.role}
                    className="crate-drop"
                    style={{
                      height: `calc(var(--crate-h) * ${p.amount / unit})`,
                      background: p.hot ? "var(--color-jump)" : ROLE_COLOR[p.role],
                      animationDelay: `${i * 150 + k * 40}ms`,
                    }}
                  />
                ))}
                <span className="crate-seams pointer-events-none absolute inset-0" aria-hidden="true" />
              </div>
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-4 gap-2 px-1 pt-2 text-center sm:gap-4">
        {j.steps.map((s) => {
          const Icon = ROLE_ICON[s.role];
          return (
            <span key={s.role} className="flex flex-col items-center gap-1 text-[13px] font-semibold leading-tight">
              <Icon size={18} style={{ color: ROLE_COLOR[s.role] }} aria-hidden="true" />
              {t.rolesShort[s.role]}
            </span>
          );
        })}
      </div>
      {!compact && (
        <figcaption className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span className="flex items-center gap-2">
            <span className="crate-seams inline-block h-3 w-4 rounded-[2px] bg-[#8a8f88]" style={{ "--crate-h": "12px" }} aria-hidden="true" />
            {t.yard.unit(num(unit, lang))}
          </span>
          <span className="flex items-center gap-2">
            <span className="inline-block h-3 w-4 rounded-[2px] bg-jump" aria-hidden="true" />
            {t.journey.biggest}
          </span>
        </figcaption>
      )}
    </figure>
  );
}

export function Toast({ message, note, onClose }) {
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(onClose, 3500);
    return () => clearTimeout(id);
  }, [message, onClose]);
  if (!message) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-8">
      <div role="status" aria-live="polite" className="toast-in pointer-events-auto flex max-w-md items-start gap-3 rounded-lg bg-ink px-4 py-3 text-white shadow-[0_8px_24px_rgba(0,0,0,0.3)]">
        <CheckCircle2 className="mt-0.5 shrink-0 text-[#7fd39b]" size={22} aria-hidden="true" />
        <div>
          <p className="font-semibold">{message}</p>
          {note && <p className="text-sm text-white/75">{note}</p>}
        </div>
      </div>
    </div>
  );
}

/** Fair-price status chip: red above the fair range, green inside it, blue below it. */
export function StatusChip({ status, compact = false }) {
  const { t, lang } = useLang();
  const tone = {
    above: "bg-jump-50 text-jump",
    fair: "bg-fair-50 text-fair",
    below: "bg-tarp-50 text-tarp-700",
  }[status.kind];
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 font-bold ${compact ? "text-xs" : "text-sm"} ${tone}`}>
      {status.kind === "above" ? `+${num(status.pct, lang)}% · ` : status.kind === "below" ? `−${num(status.pct, lang)}% · ` : ""}
      {t.status[status.kind]}
    </span>
  );
}

/** Segmented city switch used by Compare and the fair-price board. */
export function CityPicker({ value, onChange, legend, tone = "light", cities }) {
  const { lang } = useLang();
  const onTarp = tone === "tarp";
  return (
    <fieldset className="min-w-0">
      <legend className={`mb-2 text-sm font-semibold ${onTarp ? "text-tarp-100" : "text-muted"}`}>{legend}</legend>
      <div className="grid grid-cols-3 gap-2.5">
        {cities.map((c) => {
          const on = c.id === value;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(c.id)}
              className={`min-h-12 rounded-lg px-2 text-base font-bold ${
                on
                  ? onTarp
                    ? "bg-sheet text-tarp-700"
                    : "bg-tarp-600 text-white"
                  : onTarp
                    ? "bg-tarp-700/60 text-white hover:bg-tarp-700"
                    : "bg-sheet text-ink ring-1 ring-hair hover:ring-tarp-500"
              }`}
            >
              {c[lang]}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
