import { Link } from "react-router";
import { TrendingUp, BadgeCheck, Info, ArrowRight } from "lucide-react";
import { useLang } from "../i18n";
import { PageTitle } from "../components/ui";

const LINKS = [
  { to: "/forecast", key: "forecast", icon: TrendingUp },
  { to: "/traders", key: "traders", icon: BadgeCheck },
  { to: "/about", key: "about", icon: Info },
];

export default function More() {
  const { t } = useLang();
  return (
    <div>
      <PageTitle title={t.more.title} />
      <ul className="divide-y divide-hair rounded-xl bg-sheet shadow-[0_1px_3px_rgba(20,30,20,0.08)]">
        {LINKS.map(({ to, key, icon: Icon }) => (
          <li key={to}>
            <Link to={to} className="group flex min-h-[76px] items-center gap-3 px-4 py-3 hover:bg-tarp-50">
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-tarp-600 text-white">
                <Icon size={22} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="font-display block text-xl font-extrabold">{t.nav[key]}</span>
                <span className="block text-sm text-muted">{t.more[key]}</span>
              </span>
              <ArrowRight className="shrink-0 text-tarp-600 transition-transform group-hover:translate-x-0.5" size={20} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
