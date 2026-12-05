import { useEffect, useLayoutEffect, useState } from "react";
import { NavLink, Outlet, Link, useLocation } from "react-router";
import {
  Home, Route as RouteIcon, PlusCircle, TrendingUp, BadgeCheck, Info, Languages, Scale, Landmark, Ellipsis, Bot, Calculator, Map as MapIcon, FileText, Crown, LayoutDashboard, Bell, LogIn, X,
} from "lucide-react";
import { useLang, num } from "../i18n";
import { useApp } from "../state";
import { ROLE_COLOR, ROLE_ICON } from "./ui";
import { useNotifications } from "./Habits";

// Final order from the change plan. phone: the 5 bottom-bar tabs; the rest live under "More".
export const NAV = [
  { to: "/", key: "home", icon: Home, end: true, phone: true },
  { to: "/bot", key: "bot", icon: Bot, phone: true },
  { to: "/journey", key: "journey", icon: RouteIcon },
  { to: "/compare", key: "compare", icon: Scale, phone: true },
  { to: "/calculator", key: "calculator", icon: Calculator },
  { to: "/enter", key: "enter", icon: PlusCircle, phone: true },
  { to: "/forecast", key: "forecast", icon: TrendingUp },
  { to: "/heatmap", key: "heatmap", icon: MapIcon },
  { to: "/fair", key: "fair", icon: Landmark },
  { to: "/traders", key: "traders", icon: BadgeCheck },
  { to: "/reports", key: "reports", icon: FileText },
  { to: "/premium", key: "premium", icon: Crown },
  { to: "/dashboard", key: "dashboard", icon: LayoutDashboard },
  { to: "/about", key: "about", icon: Info },
];
const ROLES = ["farmer", "aratdar", "wholesaler", "retailer", "consumer"];

/* Mark: a crate under a tarp canopy. */
function Logo({ className = "size-10" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="10" fill="#fff" />
      <path d="M6 18 24 8l18 10H6z" fill="#1f5fa8" />
      <path d="M6 18h36" stroke="#174b87" strokeWidth="2" />
      <path d="M9 18v22M39 18v22" stroke="#c9a35b" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="14" y="26" width="20" height="13" rx="1.5" fill="#f07b1d" />
      <path d="M14 32.5h20M20.5 26v13M27.5 26v13" stroke="#b8560f" strokeWidth="1.5" />
    </svg>
  );
}

function LangButton({ className = "" }) {
  const { t, toggle } = useLang();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t.langSwitch}
      className={`flex min-h-11 items-center gap-2 rounded-lg bg-white px-2.5 font-semibold text-tarp-700 hover:bg-tarp-50 ${className}`}
    >
      <Languages size={18} aria-hidden="true" />
      <span className="lg:hidden">{t.langShort}</span>
      <span className="hidden lg:inline">{t.langSwitch}</span>
    </button>
  );
}

/** Bell + role menu. Both are demo only: no push notifications, no real accounts. */
function HeaderTools({ align = "right" }) {
  const { t, lang } = useLang();
  const app = useApp();
  const notes = useNotifications();
  const [open, setOpen] = useState(null); // "bell" | "user" | null
  const loc = useLocation();
  useEffect(() => {
    setOpen(null);
  }, [loc.pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const RoleIcon = ROLE_ICON[app.role];
  const pop = `absolute top-full z-50 mt-2 w-[min(320px,calc(100vw-2rem))] rounded-xl bg-sheet p-3 text-ink shadow-[0_12px_32px_-8px_rgba(0,0,0,0.4)] ring-1 ring-hair ${
    align === "right" ? "right-0" : "left-0 lg:fixed lg:left-[256px] lg:top-6 lg:mt-0"
  }`;
  const btn = "relative grid size-11 place-items-center rounded-lg bg-tarp-700 text-white hover:brightness-110";

  return (
    <div className="relative flex items-center gap-2.5">
      {open && <button type="button" aria-label={t.header.close} className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(null)} />}
      <button type="button" aria-label={t.header.notif} aria-expanded={open === "bell"} onClick={() => setOpen(open === "bell" ? null : "bell")} className={`${btn} z-50`}>
        <Bell size={20} aria-hidden="true" />
        {notes.length > 0 && (
          <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-crate text-[11px] font-bold text-white">{num(notes.length, lang)}</span>
        )}
      </button>
      <button
        type="button"
        aria-label={t.header.account}
        aria-expanded={open === "user"}
        onClick={() => setOpen(open === "user" ? null : "user")}
        className="z-50 grid size-11 place-items-center rounded-lg text-white ring-2 ring-white/70"
        style={{ background: ROLE_COLOR[app.role] }}
      >
        <RoleIcon size={20} aria-hidden="true" />
      </button>

      {open === "bell" && (
        <div className={pop} role="dialog" aria-label={t.header.notif}>
          <p className="mb-1 flex items-center gap-2 font-display text-lg font-extrabold">
            <Bell size={18} aria-hidden="true" /> {t.header.notif}
          </p>
          <ul className="divide-y divide-hair">
            {notes.length === 0 && <li className="py-2 text-muted">{t.header.noNotif}</li>}
            {notes.map(({ id, icon: Icon, text, to }) => (
              <li key={id}>
                <Link to={to} className="flex min-h-12 items-start gap-2 py-2.5 text-[15px] hover:text-tarp-700">
                  <Icon size={18} className="mt-0.5 shrink-0 text-tarp-700" aria-hidden="true" /> {text}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {open === "user" && (
        <div className={pop} role="dialog" aria-label={t.header.account}>
          <p className="text-sm text-muted">{app.loggedIn ? `${lang === "bn" ? app.user.nameBn : app.user.nameEn}` : t.header.loggedOut}</p>
          <p className="mb-2 mt-2 text-sm font-semibold text-muted">{t.header.demoRole}</p>
          <div className="grid grid-cols-5 gap-1.5">
            {ROLES.map((r) => {
              const Icon = ROLE_ICON[r];
              const on = app.role === r;
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={on}
                  onClick={() => app.setRole(r)}
                  className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-bold leading-tight ${on ? "bg-tarp-600 text-white" : "bg-ground hover:bg-tarp-50"}`}
                >
                  <Icon size={18} aria-hidden="true" style={{ color: on ? undefined : ROLE_COLOR[r] }} />
                  {t.rolesShort[r]}
                </button>
              );
            })}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <Link to="/dashboard" className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-tarp-600 text-sm font-bold text-white hover:bg-tarp-700">
              <LayoutDashboard size={16} aria-hidden="true" /> {t.nav.dashboard}
            </Link>
            <Link to="/login" className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-ground text-sm font-bold hover:bg-tarp-50">
              <LogIn size={16} aria-hidden="true" /> {t.nav.login}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

/** Login (or, once logged in, the user's name → dashboard), shown at the top of every page. Demo only. */
function AccountLink({ variant }) {
  const { t, lang } = useLang();
  const app = useApp();
  const on = app.loggedIn;
  const Icon = on ? LayoutDashboard : LogIn;
  const text = on ? (lang === "bn" ? app.user.nameBn : app.user.nameEn) : t.nav.login;
  const look =
    variant === "rail"
      ? `mx-2 mt-3 flex min-h-12 items-center justify-center gap-2.5 rounded-lg px-3 font-bold text-white ${on ? "bg-tarp-700 hover:brightness-110" : "bg-crate hover:bg-[#e06d12]"}`
      : `inline-flex min-h-10 max-w-[55%] shrink-0 items-center gap-2 rounded-full px-4 text-sm font-bold text-white ${on ? "bg-tarp-700" : "bg-crate hover:bg-[#e06d12]"}`;
  return (
    <Link to={on ? "/dashboard" : "/login"} className={`press ${look}`}>
      <Icon size={18} className="shrink-0" aria-hidden="true" />
      <span className="truncate">{text}</span>
    </Link>
  );
}

/** Floating Bazar Bot + Calculator buttons on every page. */
function Fabs() {
  const { t } = useLang();
  const { pathname } = useLocation();
  if (pathname === "/bot") return null; // the bot page has its own composer and calculator link
  return (
    <div className="fixed bottom-[92px] right-4 z-30 flex flex-col items-end gap-3 lg:bottom-6 lg:right-6">
      {pathname !== "/calculator" && (
        <Link to="/calculator" aria-label={t.header.calc} title={t.header.calc} className="press hidden size-12 place-items-center rounded-full bg-sheet lg:grid text-tarp-700 shadow-[0_6px_18px_rgba(0,0,0,0.25)] ring-1 ring-hair hover:bg-tarp-50">
          <Calculator size={22} aria-hidden="true" />
        </Link>
      )}
      {pathname !== "/bot" && (
        <Link
          to="/bot"
          aria-label={t.header.askBot}
          className="press fab-bob flex size-14 items-center justify-center gap-2 rounded-full bg-crate sm:size-auto sm:min-h-14 sm:pl-4 sm:pr-5 font-bold text-white shadow-[0_6px_18px_rgba(0,0,0,0.3)] hover:bg-[#e06d12]"
        >
          <Bot size={26} aria-hidden="true" />
          <span className="hidden sm:inline">{t.nav.bot}</span>
        </Link>
      )}
    </div>
  );
}

export default function Layout() {
  const { t } = useLang();
  const { pathname } = useLocation();
  // Braces matter: newer Chrome returns a Promise from scrollTo, and an effect must return nothing or a cleanup function.
  // Layout effect: jump to the top before the new page paints, so it never flashes at the old scroll position.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="min-h-dvh lg:pl-[248px]">
      <a
        href="#main"
        className="sr-only z-[60] rounded-lg bg-ink px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t.skip}
      </a>

      {/* Phone/tablet: tarp canopy header */}
      <header className="valance sticky top-0 z-40 bg-tarp-600 text-white lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-3 py-2.5">
          <Link to="/" className="flex min-w-0 items-center gap-2 rounded-lg">
            <Logo className="size-9 shrink-0" />
            <span className="min-w-0 leading-tight">
              <span className="font-display block truncate text-[20px] font-extrabold">{t.appName}</span>
              <span className="block truncate text-[11px] font-medium text-tarp-100">{t.appSub} · FTM</span>
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-2.5">
            <HeaderTools />
            <LangButton />
          </div>
        </div>
      </header>

      {/* Desktop: tarp rail */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col bg-tarp-600 px-4 py-6 text-white lg:flex">
        <Link to="/" className="flex items-center gap-3 rounded-lg px-2">
          <Logo className="size-11" />
          <span className="leading-tight">
            <span className="font-display block text-2xl font-extrabold">{t.appName}</span>
            <span className="block text-xs font-medium text-tarp-100">{t.appSub} · FTM</span>
          </span>
        </Link>
        <div className="mx-2 mt-6 flex items-center gap-2.5">
          <HeaderTools align="left" />
          <LangButton className="flex-1 justify-center" />
        </div>
        <AccountLink variant="rail" />
        <div className="mx-2 mt-5 h-px bg-white/20" aria-hidden="true" />
        <p className="mx-2 mt-auto rounded-md bg-tarp-700 px-3 py-2 text-xs font-medium text-tarp-100">{t.demoBanner}</p>
      </aside>

      <nav
        aria-label={t.navLabel}
        className="fixed inset-x-0 bottom-0 z-40 bg-tarp-600 pb-[env(safe-area-inset-bottom)] lg:inset-x-auto lg:bottom-16 lg:left-4 lg:top-[240px] lg:w-[216px] lg:overflow-y-auto lg:bg-transparent lg:pb-0"
      >
        <ul className="mx-auto grid max-w-3xl grid-cols-5 lg:max-w-none lg:grid-cols-1 lg:gap-0.5">
          {[...NAV, { to: "/more", key: "more", icon: Ellipsis, phone: true, phoneOnly: true }].map(({ to, key, icon: Icon, end, phone, phoneOnly }) => (
            <li key={to} className={`${phone ? "" : "hidden"} ${phoneOnly ? "lg:hidden" : "lg:block"}`}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `relative flex min-h-16 flex-col transition-colors duration-200 items-center justify-center gap-0.5 px-0.5 text-center text-[13px] font-bold leading-tight lg:min-h-10 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-lg lg:px-3 lg:text-left lg:text-[15px] ${
                    isActive ? "bg-tarp-700 text-white lg:bg-white lg:text-tarp-700" : "text-tarp-100 hover:text-white lg:hover:bg-tarp-700"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`nav-mark absolute inset-x-3 top-0 h-1 rounded-b bg-crate lg:hidden ${isActive ? "is-on" : ""}`} aria-hidden="true" />
                    <Icon size={22} className={`nav-icon lg:size-5 ${isActive ? "is-on" : ""}`} aria-hidden="true" />
                    {t.nav[key]}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center justify-between gap-3 bg-bamboo-100 px-4 pb-2.5 pt-4 lg:hidden">
        <p className="min-w-0 text-xs font-medium text-[#6b5320]">{t.demoBanner}</p>
        <AccountLink variant="strip" />
      </div>

      <main id="main" tabIndex={-1} className="mx-auto min-w-0 max-w-5xl px-4 pb-44 pt-5 outline-none lg:px-10 lg:pb-24 lg:pt-10">
        <div key={pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
      <Fabs />
    </div>
  );
}
