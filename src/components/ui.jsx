import { Sparkles, Tractor, Warehouse, Truck, Store, ShoppingBasket, CheckCircle2 } from "lucide-react";
import { useEffect } from "react";
import { useLang, label, num } from "../i18n";
import { crops } from "../data";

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
    <span className="inline-flex items-center gap-1.5 rounded-md bg-ai-50 px-2.5 py-1 text-sm font-semibold text-ai">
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

/** Crop picker: a segmented control of authored icons. Selected = tarp blue fill. */
export function CropPicker({ value, onChange, legend, tone = "light" }) {
  const { lang } = useLang();
  const onTarp = tone === "tarp";
  return (
    <fieldset className="min-w-0">
      {legend && (
        <legend className={`mb-2 text-sm font-semibold ${onTarp ? "text-tarp-100" : "text-muted"}`}>{legend}</legend>
      )}
      <div className="grid grid-cols-5 gap-1.5">
        {crops.map((c) => {
          const active = c.id === value;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(c.id)}
              className={`flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 text-[13px] font-semibold leading-tight ${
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
  const unit = j.prices.retailer <= 70 ? 5 : 10;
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
            <span key={s.role} className="flex flex-col items-center gap-0.5 text-[13px] font-semibold leading-tight">
              <Icon size={18} style={{ color: ROLE_COLOR[s.role] }} aria-hidden="true" />
              {t.rolesShort[s.role]}
            </span>
          );
        })}
      </div>
      {!compact && (
        <figcaption className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span className="crate-seams inline-block h-3 w-4 rounded-[2px] bg-[#8a8f88]" style={{ "--crate-h": "12px" }} aria-hidden="true" />
            {t.yard.unit(num(unit, lang))}
          </span>
          <span className="flex items-center gap-1.5">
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
