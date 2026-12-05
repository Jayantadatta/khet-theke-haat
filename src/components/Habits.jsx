// Shopping-habit reminder card and the in-app notification list (demo; no push notifications).
import { Link } from "react-router";
import { BellRing, Repeat, TrendingUp, Ticket } from "lucide-react";
import { useLang, num, label } from "../i18n";
import { shoppingHabits, cropById, marketById, findJourney, forecasts } from "../data";
import { useApp } from "../state";
import { CropIcon } from "./ui";
import { useTx } from "./kit";

const WEEKDAY = {
  bn: ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};

const TX = {
  bn: {
    title: "আমার কেনাকাটার অভ্যাস",
    sub: "গত কেনাকাটা দেখে মনে করিয়ে দেওয়া (ডেমো)",
    habit: (n, day, item) => `আপনি গত ${n} ${day} ${item} কিনেছেন। এই ${day}ও কিনবেন?`,
    today: (mk, item, p, u) => `আজ ${mk}-এ ${item} ৳${p}/${u}।`,
    compare: "দাম তুলনা করুন",
    beganUp: (item, day) => `${item}-এর দাম ${day} বাড়তে পারে — আগেই কিনে রাখুন`,
    quota: (l) => `এই সপ্তাহে ফ্রি AI রিপোর্ট বাকি ${l}টি`,
  },
  en: {
    title: "My shopping habits",
    sub: "Reminders from your past shopping (demo)",
    habit: (n, day, item) => `You bought ${item} on the last ${n} ${day}s. Buy again this ${day}?`,
    today: (mk, item, p, u) => `Today ${item} is ৳${p}/${u} at ${mk}.`,
    compare: "Compare prices",
    beganUp: (item, day) => `${item} prices may rise on ${day} — buy early`,
    quota: (l) => `${l} free AI reports left this week`,
  },
};

const UNITS = { bn: { kg: "কেজি", piece: "পিস", hali: "হালি" }, en: { kg: "kg", piece: "piece", hali: "hali" } };

/** Reminder lines built from the demo purchase history. */
export function useHabitLines() {
  const { lang } = useLang();
  const x = useTx(TX);
  return shoppingHabits().map((h) => {
    const crop = cropById(h.crop);
    const market = marketById(h.market);
    const price = findJourney(h.crop, h.market).prices.retailer;
    const item = label(crop, lang);
    return {
      ...h,
      text: x.habit(num(2, lang), WEEKDAY[lang][h.weekday], item),
      today: x.today(label(market, lang).split(",")[0], item, num(price, lang), UNITS[lang][crop.unit]),
      to: `/compare?city=${market.city}&crop=${h.crop}`,
    };
  });
}

export function HabitsCard({ compact = false }) {
  const x = useTx(TX);
  const lines = useHabitLines();
  return (
    <section className="rounded-xl bg-bamboo-100 p-4 text-[#4f3d15]" aria-labelledby="habits-title">
      <h2 id="habits-title" className="flex items-center gap-2 font-display text-lg font-extrabold">
        <Repeat size={20} aria-hidden="true" /> {x.title}
      </h2>
      {!compact && <p className="text-sm">{x.sub}</p>}
      <ul className="mt-2 space-y-2">
        {lines.map((h) => (
          <li key={h.crop} className="flex items-start gap-3 rounded-lg bg-sheet p-3 text-ink">
            <CropIcon id={h.crop} size={34} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-snug">{h.text}</p>
              <p className="text-sm text-muted">{h.today}</p>
              <Link to={h.to} className="mt-1 inline-flex min-h-10 items-center font-semibold text-tarp-700 hover:underline">
                {x.compare} →
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Items for the header bell. */
export function useNotifications() {
  const { lang } = useLang();
  const x = useTx(TX);
  const { left, premium } = useApp();
  const habits = useHabitLines();
  const f = forecasts.begun;
  const list = habits.map((h) => ({ id: `habit-${h.crop}`, icon: BellRing, text: `${h.text} ${h.today}`, to: h.to }));
  list.push({
    id: "fc-begun",
    icon: TrendingUp,
    text: x.beganUp(label(cropById("begun"), lang), lang === "bn" ? f.best.dayBn : f.best.dayEn),
    to: "/forecast",
  });
  if (!premium) list.push({ id: "quota", icon: Ticket, text: x.quota(num(left, lang)), to: "/premium" });
  return list;
}
