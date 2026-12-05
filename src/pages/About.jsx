import { useLang, num } from "../i18n";
import { PageTitle } from "../components/ui";

const TEAM = [
  ["Jayanta", "Technical Stuffs", "/team/jayanta.jpg"],
  ["Apurba", "Idea", "/team/apurba.jpg"],
  ["Fahim", "Research", "/team/fahim.jpg"],
  ["Srabon", "Market Analysis", "/team/srabon.jpg"],
];

const STEP_COLORS = ["var(--color-farmer)", "var(--color-aratdar)", "var(--color-wholesaler)", "var(--color-retailer)", "var(--color-tarp-600)", "var(--color-crate)", "var(--color-tarp-700)", "var(--color-fair)"];

function SdgBadge({ code, text }) {
  // A plain badge in the SDG 2 colour family; not the official UN logo.
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-16 shrink-0 place-items-center rounded-lg bg-[#c9a23a] text-center font-bold leading-none text-white">
        <span>
          <span className="block text-[11px] font-semibold">SDG</span>
          <span className="font-display block text-2xl font-extrabold">{code}</span>
        </span>
      </span>
      <p className="max-w-[60ch] text-[15px]">{text}</p>
    </div>
  );
}

export default function About() {
  const { t, lang } = useLang();
  const a = t.about;
  const sheet = "rounded-xl bg-sheet p-5 shadow-[0_1px_3px_rgba(20,30,20,0.08)] sm:p-6";
  return (
    <div className="space-y-6">
      <PageTitle title={a.title} sub={t.tagline} />

      {/* the screen's one reversed plate */}
      <section className="rounded-xl bg-tarp-600 p-5 text-white sm:p-6">
        <h2 className="font-display text-2xl font-extrabold">{a.problemT}</h2>
        <p className="mt-2 max-w-[62ch] text-base leading-relaxed">{a.problem}</p>
        <h3 className="mt-4 text-sm font-bold text-tarp-100">{a.sourcesT}</h3>
        <ul className="mt-1 space-y-2">
          {a.sources.map(([text, name, url]) => (
            <li key={url} className="text-[15px] leading-snug">
              {text}{" "}
              <a href={url} target="_blank" rel="noreferrer" className="font-semibold text-tarp-100 underline underline-offset-2 hover:text-white">
                ({name})
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className={sheet}>
        <h2 className="font-display mb-4 text-2xl font-extrabold">{a.howT}</h2>
        <ol className="divide-y divide-hair">
          {a.steps.map(([title, body], i) => (
            <li key={title} className="flex gap-3 py-3 first:pt-0 last:pb-0">
              <span
                className="font-display grid size-9 shrink-0 place-items-center rounded-md text-lg font-extrabold text-white"
                style={{ background: STEP_COLORS[i] }}
              >
                {num(i + 1, lang)}
              </span>
              <div>
                <p className="font-semibold">{title}</p>
                <p className="max-w-[60ch] text-[15px] text-muted">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={sheet}>
        <h2 className="font-display mb-4 text-2xl font-extrabold">{a.sdgT}</h2>
        <div className="space-y-4">
          <SdgBadge code="2.c" text={a.sdg2c} />
          <SdgBadge code="2.3" text={a.sdg23} />
        </div>
      </section>

      <section className={sheet}>
        <h2 className="font-display mb-4 text-2xl font-extrabold">{a.teamT}</h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {TEAM.map(([name, role, photo]) => (
            <li key={name} className="flex flex-col items-center rounded-lg bg-ground p-3 text-center">
              <img
                src={photo}
                alt={name}
                width="96"
                height="96"
                loading="lazy"
                className="size-24 rounded-full object-cover ring-4 ring-tarp-600"
              />
              <p className="font-display mt-2 text-lg font-extrabold">{name}</p>
              <p className="text-sm text-muted">{role}</p>
            </li>
          ))}
        </ul>
      </section>

    </div>
  );
}
