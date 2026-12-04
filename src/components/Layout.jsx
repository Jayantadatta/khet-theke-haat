import { NavLink, Outlet, Link } from "react-router";
import { Home, Route as RouteIcon, PlusCircle, TrendingUp, BadgeCheck, Info, Languages, Scale, Landmark, Ellipsis } from "lucide-react";
import { useLang } from "../i18n";

// phone: six tabs in the bottom bar; desktop: every page in the tarp rail
const NAV = [
  { to: "/", key: "home", icon: Home, end: true, phone: true, desk: true },
  { to: "/journey", key: "journey", icon: RouteIcon, phone: true, desk: true },
  { to: "/compare", key: "compare", icon: Scale, phone: true, desk: true },
  { to: "/fair", key: "fair", icon: Landmark, phone: true, desk: true },
  { to: "/enter", key: "enter", icon: PlusCircle, phone: true, desk: true },
  { to: "/forecast", key: "forecast", icon: TrendingUp, desk: true },
  { to: "/traders", key: "traders", icon: BadgeCheck, desk: true },
  { to: "/about", key: "about", icon: Info, desk: true },
  { to: "/more", key: "more", icon: Ellipsis, phone: true },
];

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
      className={`flex min-h-11 items-center gap-1.5 rounded-lg bg-white px-3 font-semibold text-tarp-700 hover:bg-tarp-50 ${className}`}
    >
      <Languages size={18} aria-hidden="true" />
      {t.langSwitch}
    </button>
  );
}

export default function Layout() {
  const { t } = useLang();
  return (
    <div className="min-h-dvh lg:pl-[248px]">
      <a
        href="#main"
        className="sr-only z-[60] rounded-lg bg-ink px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t.skip}
      </a>

      {/* Phone/tablet: tarp canopy header */}
      <header className="valance sticky top-0 z-30 bg-tarp-600 text-white lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2.5">
          <Link to="/" className="flex items-center gap-2.5 rounded-lg">
            <Logo />
            <span className="leading-tight">
              <span className="font-display block text-[22px] font-extrabold">{t.appName}</span>
              <span className="block text-xs font-medium text-tarp-100">{t.appSub} · FTM</span>
            </span>
          </Link>
          <LangButton />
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
        <LangButton className="mx-2 mt-6 justify-center" />
        <p className="mx-2 mt-auto rounded-md bg-tarp-700 px-3 py-2 text-xs font-medium text-tarp-100">{t.demoBanner}</p>
      </aside>

      <nav
        aria-label={t.navLabel}
        className="fixed inset-x-0 bottom-0 z-40 bg-tarp-600 pb-[env(safe-area-inset-bottom)] lg:inset-x-auto lg:bottom-auto lg:left-4 lg:top-[164px] lg:w-[216px] lg:bg-transparent lg:pb-0"
      >
        <ul className="mx-auto grid max-w-3xl grid-cols-6 lg:max-w-none lg:grid-cols-1 lg:gap-1">
          {NAV.map(({ to, key, icon: Icon, end, phone, desk }) => (
            <li key={to} className={`${phone ? "" : "hidden"} ${desk ? "lg:block" : "lg:hidden"}`}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `relative flex min-h-16 flex-col items-center justify-center gap-0.5 px-0.5 text-center text-[13px] font-bold leading-tight lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-lg lg:px-3 lg:text-left lg:text-base ${
                    isActive ? "bg-tarp-700 text-white lg:bg-white lg:text-tarp-700" : "text-tarp-100 hover:text-white lg:hover:bg-tarp-700"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`absolute inset-x-3 top-0 h-1 rounded-b bg-crate lg:hidden ${isActive ? "" : "hidden"}`}
                      aria-hidden="true"
                    />
                    <Icon size={22} aria-hidden="true" />
                    {t.nav[key]}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <p className="bg-bamboo-100 px-4 pb-1 pt-3 text-center text-xs font-medium text-[#6b5320] lg:hidden">{t.demoBanner}</p>

      <main id="main" tabIndex={-1} className="mx-auto min-w-0 max-w-5xl px-4 pb-28 pt-5 outline-none lg:px-10 lg:pb-16 lg:pt-10">
        <Outlet />
      </main>
    </div>
  );
}
