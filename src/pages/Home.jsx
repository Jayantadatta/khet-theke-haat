import AdBanner from "../components/AdBanner";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Search, ArrowRight, ShoppingBasket, Tractor, MapPin, Landmark, Bot, Calculator } from "lucide-react";
import { useLang, num, label } from "../i18n";
import { crops, topMarkups, cropById, marketById, findJourney } from "../data";
import { CrateYard, CropIcon } from "../components/ui";

function Door({ to, icon: Icon, title, sub, color }) {
  return (
    <Link
      to={to}
      className="press lift group flex min-h-[88px] items-center gap-4 rounded-xl bg-sheet p-4 shadow-[0_1px_3px_rgba(20,30,20,0.08)] ring-1 ring-transparent hover:ring-tarp-500"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-lg text-white" style={{ background: color }}>
        <Icon size={26} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="font-display block text-[22px] font-extrabold leading-tight">{title}</span>
        <span className="block text-sm text-muted">{sub}</span>
      </span>
      <ArrowRight className="shrink-0 text-tarp-600 transition-transform group-hover:translate-x-0.5" size={22} aria-hidden="true" />
    </Link>
  );
}

export default function Home() {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const raw = q.trim().normalize("NFC");
  const query = raw.toLowerCase();
  const matches = query
    ? crops.filter((c) => c.bn.normalize("NFC").includes(raw) || c.en.toLowerCase().includes(query) || c.id.includes(query))
    : crops;

  const onSubmit = (e) => {
    e.preventDefault();
    if (matches.length) navigate(`/journey?crop=${matches[0].id}`);
  };

  const hero = findJourney("begun", "kawran");
  const heroCrop = cropById("begun");
  const heroMarket = marketById("kawran");
  const marketShort = label(heroMarket, lang).split(",")[0];

  return (
    <div className="space-y-8">
      {/* the screen's one reversed plate: the tarp, with the product working inside it */}
      <section className="grid grid-cols-[minmax(0,1fr)] gap-5 rounded-2xl bg-tarp-600 p-5 text-white sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-10 lg:p-9">
        <div>
          <h1 className="font-display text-[28px] font-extrabold leading-[1.15] sm:text-[44px]">{t.tagline}</h1>
          <p className="mt-2 max-w-[42ch] text-[15px] text-tarp-100 sm:mt-3 sm:text-lg">{t.home.heroLead}</p>
          <p className="mt-3 flex items-start gap-2 sm:mt-5 text-[15px] font-semibold">
            <CropIcon id="begun" size={24} className="shrink-0 rounded-full bg-white p-0.5" />
            {t.home.heroFact(label(heroCrop, lang), marketShort, num(hero.prices.farmer, lang), num(hero.prices.retailer, lang))}
          </p>
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 text-ink sm:grid-cols-2 lg:hidden">
            <Door to="/compare" icon={ShoppingBasket} title={t.home.buyDoor} sub={t.home.buyDoorSub} color="var(--color-retailer)" />
          <Door to="/enter" icon={Tractor} title={t.home.sellDoor} sub={t.home.sellDoorSub} color="var(--color-farmer)" />
          </div>
        </div>
        <Link
          to="/journey?crop=begun&market=kawran"
          aria-label={`${t.home.previewTitle}: ${label(heroCrop, lang)}, ${marketShort}`}
          className="press lift block rounded-xl bg-sheet p-4 text-ink shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)] sm:p-5"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-semibold">
              <CropIcon id="begun" size={24} />
              {label(heroCrop, lang)}
            </span>
            <span className="flex items-center gap-1.5 text-sm text-muted">
              <MapPin size={14} aria-hidden="true" />
              {marketShort}
            </span>
          </div>
          <CrateYard journey={hero} compact animKey="home" />
          <div className="mt-3 flex items-baseline justify-between border-t border-hair pt-2">
            <span className="text-sm font-semibold text-muted">{t.home.previewTotal}</span>
            <span className="font-display text-[34px] font-extrabold leading-none text-tarp-700">+{num(hero.totalPct, lang)}%</span>
          </div>
        </Link>
      </section>

      <div className="hidden gap-3 sm:grid-cols-2 lg:grid">
        <Door to="/compare" icon={ShoppingBasket} title={t.home.buyDoor} sub={t.home.buyDoorSub} color="var(--color-retailer)" />
        <Door to="/enter" icon={Tractor} title={t.home.sellDoor} sub={t.home.sellDoorSub} color="var(--color-farmer)" />
      </div>

      <div className="-mt-3 grid grid-cols-2 gap-3 lg:mt-0">
        {[
          ["/bot", Bot, t.home.botCard, t.home.botCardSub, "bg-crate"],
          ["/calculator", Calculator, t.home.calcCard, t.home.calcCardSub, "bg-tarp-700"],
        ].map(([to, Icon, title, sub, bg]) => (
          <Link
            key={to}
            to={to}
            className="press lift group flex min-h-[88px] flex-col gap-2.5 rounded-xl bg-sheet p-3 shadow-[0_1px_3px_rgba(20,30,20,0.08)] ring-1 ring-transparent hover:ring-tarp-500 sm:flex-row sm:items-center sm:p-4"
          >
            <span className={`grid size-11 shrink-0 place-items-center rounded-lg text-white ${bg}`}>
              <Icon size={24} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="font-display block text-lg font-extrabold leading-tight sm:text-[22px]">{title}</span>
              <span className="block text-xs text-muted sm:text-sm">{sub}</span>
            </span>
          </Link>
        ))}
      </div>

      <form onSubmit={onSubmit} role="search">
        <label htmlFor="crop-search" className="font-display mb-3 block text-2xl font-extrabold">
          {t.home.searchLabel}
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={22} aria-hidden="true" />
          <input
            id="crop-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.home.searchPh}
            autoComplete="off"
            className="min-h-14 w-full rounded-lg bg-sheet pl-12 pr-4 text-lg ring-1 ring-hair outline-none placeholder:text-muted focus:ring-2 focus:ring-tarp-600"
          />
        </div>
        {matches.length ? (
          <div className="mt-4 grid grid-cols-2 gap-2.5 min-[420px]:grid-cols-3 sm:grid-cols-4">
            {matches.map((c) => (
              <Link
                key={c.id}
                to={`/journey?crop=${c.id}`}
                className="press lift flex min-h-14 min-w-0 items-center gap-2.5 rounded-xl bg-sheet px-3.5 text-base font-semibold ring-1 ring-hair hover:ring-tarp-500"
              >
                <CropIcon id={c.id} size={26} className="shrink-0" />
                <span className="truncate">{label(c, lang)}</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-lg bg-bamboo-100 p-3 text-[#6b5320]">{t.home.noMatch}</p>
        )}
      </form>

      {/* desktop: the top markups and the sponsored card share a row; phone: stacked */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-end lg:gap-6">
      <section aria-labelledby="top-title">
        <h2 id="top-title" className="font-display text-2xl font-extrabold">{t.home.topTitle}</h2>
        <p className="text-sm text-muted">{t.home.topSub}</p>
        <ol className="mt-3 divide-y divide-hair rounded-xl bg-sheet shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
          {topMarkups(3).map((j, i) => {
            const crop = cropById(j.crop);
            const market = marketById(j.market);
            return (
              <li key={`${j.crop}-${j.market}`}>
                <Link
                  to={`/journey?crop=${j.crop}&market=${j.market}`}
                  className="group flex min-h-[76px] items-center gap-3 px-4 py-3 hover:bg-tarp-50"
                >
                  <span className="font-display w-6 text-xl font-extrabold text-muted">{num(i + 1, lang)}</span>
                  <CropIcon id={j.crop} size={34} className="shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-tight">{label(crop, lang)}</span>
                    <span className="block truncate text-sm text-muted">
                      {label(market, lang).split(",")[0]} · ৳{num(j.prices.farmer, lang)} → ৳{num(j.prices.retailer, lang)}
                    </span>
                  </span>
                  <span className="font-display text-[30px] font-extrabold leading-none text-tarp-700">+{num(j.totalPct, lang)}%</span>
                  <ArrowRight className="hidden shrink-0 text-tarp-600 transition-transform group-hover:translate-x-0.5 sm:block" size={20} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <AdBanner />
      </div>

      <Link
        to="/fair"
        className="press lift group flex min-h-[88px] items-center gap-4 rounded-xl bg-sheet p-4 shadow-[0_1px_3px_rgba(20,30,20,0.08)] ring-1 ring-transparent hover:ring-tarp-500"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-tarp-700 text-white">
          <Landmark size={26} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="font-display block text-[22px] font-extrabold leading-tight">{t.home.govTitle}</span>
          <span className="block text-sm text-muted">{t.home.govSub}</span>
        </span>
        <ArrowRight className="shrink-0 text-tarp-600 transition-transform group-hover:translate-x-0.5" size={22} aria-hidden="true" />
      </Link>
    </div>
  );
}
