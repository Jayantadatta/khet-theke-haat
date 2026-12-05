// Sponsored banner: shows the ad income stream in the demo. Clearly labelled, never shown to Premium users,
// and it does not leave the app (no tracking, no external link) — tapping it only explains what would happen.
// layout "stack": label row + image (fits a column). layout "row": on desktop, image left and a short note right.
import { useCallback, useState } from "react";
import { Link } from "react-router";
import { Megaphone, Crown } from "lucide-react";
import { useApp } from "../state";
import { Toast } from "./ui";
import { useTx } from "./kit";

const TX = {
  bn: {
    label: "বিজ্ঞাপন",
    demo: "ডেমো",
    noAds: "প্রিমিয়ামে বিজ্ঞাপন নেই",
    why: "ফ্রি ব্যবহারকারীদের জন্য লেবেল করা বিজ্ঞাপন — এই আয়ে অ্যাপটি কৃষক ও ক্রেতাদের জন্য ফ্রি থাকে।",
    tapped: "ডেমো বিজ্ঞাপন",
    tappedNote: "পূর্ণ সংস্করণে বিজ্ঞাপনদাতার পাতা খুলবে। বিজ্ঞাপন থেকে আয় অ্যাপটি সবার জন্য ফ্রি রাখতে সাহায্য করে।",
  },
  en: {
    label: "Sponsored",
    demo: "demo",
    noAds: "No ads on Premium",
    why: "Labelled ads for free users — this income keeps the app free for farmers and shoppers.",
    tapped: "Demo ad",
    tappedNote: "In the full version this opens the advertiser's page. Ad income helps keep the app free for everyone.",
  },
};

export default function AdBanner({ layout = "stack", className = "" }) {
  const x = useTx(TX);
  const app = useApp();
  const [toast, setToast] = useState(null);
  const close = useCallback(() => setToast(null), []);
  if (app.premium) return null;

  const tag = (
    <span className="inline-flex items-center gap-2 rounded-md bg-ink/80 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-white">
      <Megaphone size={13} aria-hidden="true" /> {x.label} · {x.demo}
    </span>
  );
  const noAds = (
    <Link to="/premium" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-tarp-700 hover:underline">
      <Crown size={15} aria-hidden="true" /> {x.noAds}
    </Link>
  );
  const image = (
    <button
      type="button"
      onClick={() => setToast({ message: x.tapped, note: x.tappedNote })}
      className="lift group block w-full overflow-hidden rounded-xl bg-ink shadow-[0_10px_30px_-14px_rgba(0,0,0,0.6)]"
    >
      <img
        src="/ads/rr-perfumes.webp"
        alt="R&R Perfumes — The Art of Perfume: exploring the world of perfume creation"
        width="1500"
        height="843"
        loading="lazy"
        decoding="async"
        className="aspect-[1500/843] w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]"
      />
    </button>
  );

  return (
    <aside className={className} aria-label={x.label}>
      {layout === "row" ? (
        <div className="rounded-2xl bg-sheet p-3 shadow-[0_1px_3px_rgba(20,30,20,0.08)] sm:p-4 lg:grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center lg:gap-6">
          {image}
          <div className="mt-3 space-y-2 lg:mt-0">
            {tag}
            <p className="font-display text-2xl font-extrabold leading-tight">R&amp;R Perfumes</p>
            <p className="text-[15px] text-muted">{x.why}</p>
            {noAds}
          </div>
        </div>
      ) : (
        <>
          <div className="mb-2 flex min-h-10 flex-wrap items-center justify-between gap-x-3 gap-y-1">
            {tag}
            {noAds}
          </div>
          {image}
        </>
      )}
      <Toast message={toast?.message} note={toast?.note} onClose={close} />
    </aside>
  );
}
