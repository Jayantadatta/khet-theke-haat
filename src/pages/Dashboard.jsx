import { Link } from "react-router";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import {
  LayoutDashboard, Wallet, PiggyBank, Store, Bell, Crown, LogIn, BadgeCheck, AlertTriangle, Calculator, TrendingUp, TrendingDown, Minus, ClipboardList, Gauge, ArrowRight, Bookmark,
} from "lucide-react";
import { useLang, num, label, shortDate } from "../i18n";
import { plans, monthlySpend, marketById, cropById, findJourney, forecastExtra } from "../data";
import { useApp } from "../state";
import { AiBadge, CropIcon, ROLE_COLOR, ROLE_ICON } from "../components/ui";
import { HabitsCard, useNotifications } from "../components/Habits";
import { QuotaPill, useTx, sheet, money } from "../components/kit";

const TX = {
  bn: {
    title: "আমার ড্যাশবোর্ড",
    demoRole: "ডেমো: ভূমিকা বদলান",
    loginPrompt: "লগইন করলে আপনার তথ্য এখানে জমা থাকবে (ডেমো)",
    login: "লগইন",
    spending: "মাসিক বাজার খরচ",
    saved: "সস্তা বাজার বেছে সাশ্রয়",
    thisYear: "জুলাই–ডিসেম্বর মোট",
    savedMarkets: "আমার পছন্দের বাজার",
    myReports: "আমার জানানো দাম",
    sold: "বেচেছি",
    myAvg: "আমার গড় বিক্রয় দাম",
    marketAvg: "বাজারে কৃষকের গড় দাম",
    myCrops: "আমার ফসলের সম্ভাব্য দাম (৭ দিন)",
    bestSell: "কোথায় বেচবেন",
    bestSellLine: (mk, day) => `${mk}, সম্ভবত ${day}`,
    trust: "আস্থা স্কোর",
    reports: "মোট রিপোর্ট",
    flags: "সন্দেহজনক দাম চিহ্ন",
    noFlags: "আপনার কোনো দামে সন্দেহ চিহ্ন নেই",
    flagLine: "আপনার ১টি দাম বাজার গড়ের অনেক বেশি — যাচাই চলছে",
    mineVsAvg: "আমার দাম বনাম বাজার গড়",
    mine: "আমার",
    avg: "গড়",
    calc: "হিসাব যন্ত্র খুলুন",
    plan: "প্ল্যান",
    basic: "বেসিক (ফ্রি)",
    premium: "প্রিমিয়াম",
    upgrade: "আপগ্রেড",
    notif: "নোটিফিকেশন",
    up: "বাড়তে পারে",
    down: "কমতে পারে",
    flat: "স্থির",
    conf: "আস্থা",
  },
  en: {
    title: "My dashboard",
    demoRole: "Demo: switch role",
    loginPrompt: "Log in to keep your data here (demo)",
    login: "Log in",
    spending: "Monthly grocery spending",
    saved: "Saved by choosing cheaper markets",
    thisYear: "July–December total",
    savedMarkets: "My saved markets",
    myReports: "Prices I reported",
    sold: "Sold",
    myAvg: "My average selling price",
    marketAvg: "Market average farmer price",
    myCrops: "Likely prices for my crops (7 days)",
    bestSell: "Where to sell",
    bestSellLine: (mk, day) => `${mk}, likely on ${day}`,
    trust: "Trust score",
    reports: "Total reports",
    flags: "Suspicious-price flags",
    noFlags: "None of your prices are flagged",
    flagLine: "1 of your prices is far above the market average — under review",
    mineVsAvg: "My prices vs market average",
    mine: "Mine",
    avg: "Avg",
    calc: "Open the calculator",
    plan: "Plan",
    basic: "Basic (free)",
    premium: "Premium",
    upgrade: "Upgrade",
    notif: "Notifications",
    up: "may rise",
    down: "may fall",
    flat: "steady",
    conf: "confidence",
  },
};

const planById = (id) => plans.find((p) => p.id === id);
const ROLES = ["farmer", "aratdar", "wholesaler", "retailer", "consumer"];
const MONTHS = { bn: ["জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"], en: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] };

function Stat({ icon: Icon, k, v, tone = "" }) {
  return (
    <div className={`${sheet} p-4`}>
      <p className="flex items-center gap-2 text-sm font-semibold text-muted">
        <Icon size={16} aria-hidden="true" /> {k}
      </p>
      <p className={`font-display mt-1 text-[30px] font-extrabold leading-none ${tone}`}>{v}</p>
    </div>
  );
}

function Outlook({ cropId, x, lang }) {
  const o = forecastExtra.outlook[cropId];
  const Icon = o.dir === "up" ? TrendingUp : o.dir === "down" ? TrendingDown : Minus;
  return (
    <li className="flex items-center gap-3 py-2.5">
      <CropIcon id={cropId} size={30} />
      <span className="min-w-0 flex-1 font-semibold">{label(cropById(cropId), lang)}</span>
      <span className={`flex items-center gap-1.5 text-sm font-bold ${o.dir === "up" ? "text-fair" : o.dir === "down" ? "text-jump" : "text-muted"}`}>
        <Icon size={17} aria-hidden="true" />
        {o.dir === "flat" ? x.flat : `${o.dir === "up" ? "+" : "−"}${num(o.pct, lang)}% ${x[o.dir]}`}
      </span>
      <span className="text-xs text-muted">
        {x.conf} {num(o.confidence, lang)}%
      </span>
    </li>
  );
}

export default function Dashboard() {
  const { t, lang } = useLang();
  const x = useTx(TX);
  const app = useApp();
  const notes = useNotifications();
  const u = app.user;
  const RoleIcon = ROLE_ICON[app.role];

  const consumer = () => {
    const data = monthlySpend.map((m, i) => ({ name: MONTHS[lang][i], spent: m.spent, saved: m.saved }));
    const total = monthlySpend.reduce((a, m) => a + m.spent, 0);
    const saved = monthlySpend.reduce((a, m) => a + m.saved, 0);
    return (
      <>
        <div className="grid grid-cols-2 gap-3">
          <Stat icon={Wallet} k={x.thisYear} v={money(total, lang)} />
          <Stat icon={PiggyBank} k={x.saved} v={money(saved, lang)} tone="text-fair" />
        </div>
        <section className={`${sheet} p-4 sm:p-5`}>
          <h2 className="font-display text-xl font-extrabold">{x.spending}</h2>
          <div className="mt-2 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
                <CartesianGrid stroke="#d3d7d0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#50564f" }} tickLine={false} axisLine={{ stroke: "#c9a35b", strokeWidth: 2 }} />
                <YAxis tickFormatter={(v) => `৳${num(v / 1000, lang)}k`} tick={{ fontSize: 12, fill: "#50564f" }} tickLine={false} axisLine={false} />
                <Tooltip formatter={(v, n) => [money(v, lang), n === "spent" ? x.spending : x.saved]} contentStyle={{ borderRadius: 8, border: "1px solid #d3d7d0" }} />
                <Bar dataKey="spent" fill="#1f5fa8" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                <Bar dataKey="saved" fill="#2e7d4f" radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-1 flex gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm bg-tarp-600" aria-hidden="true" /> {x.spending}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-3 rounded-sm bg-fair" aria-hidden="true" /> {x.saved}
            </span>
          </p>
        </section>
        <HabitsCard />
        <section className={`${sheet} p-4 sm:p-5`}>
          <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
            <Bookmark size={20} aria-hidden="true" /> {x.savedMarkets}
          </h2>
          <ul className="mt-2 divide-y divide-hair">
            {u.saved.map((id) => (
              <li key={id}>
                <Link to={`/compare?city=${marketById(id).city}`} className="flex min-h-12 items-center gap-2 font-semibold hover:text-tarp-700">
                  <Store size={18} aria-hidden="true" /> {label(marketById(id), lang)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </>
    );
  };

  const farmer = () => {
    const begun = u.reported.filter((r) => r[1] === "begun");
    const myAvg = Math.round(begun.reduce((a, r) => a + r[2], 0) / begun.length);
    const mkAvg = findJourney("begun", u.market).prices.farmer;
    const o = forecastExtra.outlook.begun;
    return (
      <>
        <div className="grid grid-cols-2 gap-3">
          <Stat icon={Wallet} k={`${x.myAvg} (${label(cropById("begun"), lang)})`} v={`৳${num(myAvg, lang)}`} />
          <Stat icon={Store} k={x.marketAvg} v={`৳${num(mkAvg, lang)}`} tone={myAvg < mkAvg ? "text-jump" : "text-fair"} />
        </div>
        <section className={`${sheet} p-4 sm:p-5`}>
          <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
            <ClipboardList size={20} aria-hidden="true" /> {x.myReports}
          </h2>
          <ul className="mt-2 divide-y divide-hair">
            {u.reported.map(([date, crop, price]) => (
              <li key={date + crop} className="flex min-h-12 items-center gap-3 py-2">
                <CropIcon id={crop} size={28} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{label(cropById(crop), lang)}</span>
                  <span className="block text-xs text-muted">
                    {x.sold} · {label(marketById(u.market), lang).split(",")[0]} · {shortDate(date, lang)}
                  </span>
                </span>
                <span className="font-display text-2xl font-extrabold">৳{num(price, lang)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className={`${sheet} p-4 sm:p-5`}>
          <h2 className="flex flex-wrap items-center gap-2 font-display text-xl font-extrabold">
            {x.myCrops} <AiBadge />
          </h2>
          <ul className="mt-1 divide-y divide-hair">
            {u.crops.map((c) => (
              <Outlook key={c} cropId={c} x={x} lang={lang} />
            ))}
          </ul>
        </section>
        <section className="rounded-xl bg-tarp-600 p-4 text-white">
          <p className="text-sm font-semibold text-tarp-100">{x.bestSell}</p>
          <p className="font-display text-2xl font-extrabold">
            {x.bestSellLine(label(marketById(o.sellMarket), lang).split(",")[0], lang === "bn" ? o.sellDayBn : o.sellDayEn)}
          </p>
          <Link to="/forecast" className="mt-1 inline-flex min-h-10 items-center gap-1.5 font-semibold text-tarp-100 hover:text-white">
            {t.nav.forecast} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      </>
    );
  };

  const trader = () => (
    <>
      <div className="grid grid-cols-3 gap-3">
        <Stat icon={Gauge} k={x.trust} v={num(u.trust, lang)} tone={u.trust >= 80 ? "text-fair" : u.trust >= 50 ? "" : "text-jump"} />
        <Stat icon={ClipboardList} k={x.reports} v={num(u.reports, lang)} />
        <Stat icon={AlertTriangle} k={x.flags} v={num(u.flags, lang)} tone={u.flags ? "text-jump" : ""} />
      </div>
      <p className={`flex items-start gap-2 rounded-lg p-3 text-[15px] font-semibold ${u.flags ? "bg-jump-50 text-jump" : "bg-fair-50 text-fair"}`}>
        {u.flags ? <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> : <BadgeCheck size={18} className="mt-0.5 shrink-0" aria-hidden="true" />}
        {u.flags ? x.flagLine : x.noFlags}
      </p>
      <section className={`${sheet} p-4 sm:p-5`}>
        <h2 className="flex flex-wrap items-center gap-2 font-display text-xl font-extrabold">
          {x.mineVsAvg} <AiBadge />
        </h2>
        <ul className="mt-2 divide-y divide-hair">
          {u.mine.map(([crop, mine]) => {
            const avg = findJourney(crop, u.market).prices[app.role];
            const diff = Math.round(((mine - avg) / avg) * 100);
            return (
              <li key={crop} className="flex min-h-14 items-center gap-3 py-2">
                <CropIcon id={crop} size={28} />
                <span className="min-w-0 flex-1 font-semibold">{label(cropById(crop), lang)}</span>
                <span className="text-right text-sm">
                  <span className="block">
                    {x.mine} <b className="font-display text-xl">৳{num(mine, lang)}</b>
                  </span>
                  <span className="block text-muted">
                    {x.avg} ৳{num(avg, lang)} ·{" "}
                    <b className={diff > 20 ? "text-jump" : diff < 0 ? "text-fair" : ""}>
                      {diff > 0 ? "+" : diff < 0 ? "−" : ""}
                      {num(Math.abs(diff), lang)}%
                    </b>
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
      <Link to="/calculator" className={`${sheet} press lift flex min-h-16 items-center gap-4 p-4 font-semibold hover:ring-1 hover:ring-tarp-500`}>
        <span className="grid size-11 place-items-center rounded-lg bg-tarp-600 text-white">
          <Calculator size={22} aria-hidden="true" />
        </span>
        <span className="flex-1">{x.calc}</span>
        <ArrowRight size={20} className="text-tarp-600" aria-hidden="true" />
      </Link>
    </>
  );

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl text-white" style={{ background: ROLE_COLOR[app.role] }}>
          <RoleIcon size={26} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="font-display text-[30px] font-extrabold leading-tight sm:text-[36px]">{x.title}</h1>
          <p className="flex flex-wrap items-center gap-x-2 text-muted">
            {lang === "bn" ? u.nameBn : u.nameEn} · {t.roles[app.role]}
            {app.verified && (
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-fair">
                <BadgeCheck size={15} aria-hidden="true" /> NID
              </span>
            )}
          </p>
        </div>
      </div>

      {/* demo role switch */}
      <fieldset className="mb-4">
        <legend className="mb-1.5 text-sm font-semibold text-muted">{x.demoRole}</legend>
        <div className="grid grid-cols-5 gap-2">
          {ROLES.map((r) => {
            const Icon = ROLE_ICON[r];
            const on = app.role === r;
            return (
              <button
                key={r}
                type="button"
                aria-pressed={on}
                onClick={() => app.setRole(r)}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-lg px-0.5 text-xs font-bold leading-tight ${on ? "bg-tarp-600 text-white" : "bg-sheet ring-1 ring-hair hover:ring-tarp-500"}`}
              >
                <Icon size={20} aria-hidden="true" style={{ color: on ? undefined : ROLE_COLOR[r] }} />
                {t.rolesShort[r]}
              </button>
            );
          })}
        </div>
      </fieldset>

      {!app.loggedIn && (
        <Link to="/login" className="mb-4 flex min-h-12 items-center gap-2 rounded-lg bg-bamboo-100 px-4 py-2 font-semibold text-[#6b5320] hover:underline">
          <LogIn size={18} aria-hidden="true" /> {x.loginPrompt} → {x.login}
        </Link>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
        <div className="space-y-4">{app.role === "consumer" ? consumer() : app.role === "farmer" ? farmer() : trader()}</div>

        <aside className="space-y-4">
          <section className={`${sheet} space-y-2 p-4`}>
            <p className="flex items-center gap-2 text-sm font-semibold text-muted">
              <Crown size={16} aria-hidden="true" /> {x.plan}
            </p>
            <p className="font-display text-2xl font-extrabold">{app.premium ? (lang === "bn" ? planById(app.plan).nameBn : planById(app.plan).nameEn) : x.basic}</p>
            <QuotaPill />
            {!app.premium && (
              <Link to="/premium" className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-tarp-600 font-bold text-white hover:bg-tarp-700">
                <Crown size={18} aria-hidden="true" /> {x.upgrade}
              </Link>
            )}
          </section>
          <section className={`${sheet} p-4`}>
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
              <Bell size={20} aria-hidden="true" /> {x.notif}
            </h2>
            <ul className="mt-2 divide-y divide-hair">
              {notes.map(({ id, icon: Icon, text, to }) => (
                <li key={id}>
                  <Link to={to} className="flex min-h-12 items-start gap-2 py-2.5 text-[15px] hover:text-tarp-700">
                    <Icon size={18} className="mt-0.5 shrink-0 text-tarp-700" aria-hidden="true" /> {text}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
