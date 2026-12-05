import { useCallback, useState } from "react";
import { Crown, Check, Wallet, Building2, Store, User, Sparkles, RotateCcw } from "lucide-react";
import { useLang } from "../i18n";
import { plans } from "../data";
import { useApp } from "../state";
import { Toast } from "../components/ui";
import { QuotaPill, useTx, sheet } from "../components/kit";

const ICON = { basic: User, personal: Crown, business: Store, b2b: Building2 };

const TX = {
  bn: {
    title: "প্রিমিয়াম",
    sub: "বেসিক সবার জন্য ফ্রি। বেশি বিশ্লেষণ, রিপোর্ট আর ব্যবসার টুল চাইলে প্রিমিয়াম।",
    proposed: "প্রস্তাবিত মূল্য",
    current: "বর্তমান প্ল্যান",
    pay: "bKash দিয়ে পেমেন্ট (ডেমো)",
    contact: "যোগাযোগ করুন",
    paid: "পেমেন্ট সফল (ডেমো)",
    paidNote: "কোনো টাকা কাটা হয়নি — এটি শুধু ডেমো।",
    contacted: "অনুরোধ নেওয়া হয়েছে (ডেমো)",
    contactedNote: "পূর্ণ সংস্করণে আমাদের দল যোগাযোগ করবে।",
    who: "কারা টাকা দেবেন",
    whoList: [
      "ক্রেতা: মাসে ৳৪৯ — সস্তা বাজার বেছে মাসে কয়েকশো টাকা সাশ্রয়",
      "পাইকার ও আড়তদার: হিসাব যন্ত্র প্রো ও চাহিদা-সরবরাহ ম্যাপ",
      "সুপারশপ, সরকারি বাজার মনিটর, এনজিও ও গবেষক: পুরো ডেটা ও এক্সপোর্ট",
      "বিজ্ঞাপনদাতা: ফ্রি ব্যবহারকারীরা হোম ও তুলনা পাতায় লেবেল করা বিজ্ঞাপন দেখেন (যেমন ডেমোতে R&R Perfumes); প্রিমিয়ামে বিজ্ঞাপন নেই",
    ],
    note: "ডেমো: পেমেন্ট করলে শুধু এই সেশনে প্রিমিয়াম চালু হয়; পাতা রিলোড করলে আবার বেসিক।",
    back: "বেসিকে ফিরে যান",
  },
  en: {
    title: "Premium",
    sub: "Basic is free for everyone. Get Premium for more analysis, reports and business tools.",
    proposed: "Proposed price",
    current: "Current plan",
    pay: "Pay with bKash (demo)",
    contact: "Contact us",
    paid: "Payment successful (demo)",
    paidNote: "No money was taken — this is only a demo.",
    contacted: "Request received (demo)",
    contactedNote: "In the full version our team will get in touch.",
    who: "Who pays",
    whoList: [
      "Shoppers: ৳49 a month — save a few hundred taka a month by choosing cheaper markets",
      "Wholesalers and aratdars: calculator pro and the demand-supply map",
      "Supermarkets, government market monitors, NGOs and researchers: full data and export",
      "Advertisers: free users see labelled ads on Home and Compare (like R&R Perfumes in this demo); Premium has no ads",
    ],
    note: "Demo: paying turns on Premium for this session only; reloading the page goes back to Basic.",
    back: "Back to Basic",
  },
};

export default function Premium() {
  const { lang } = useLang();
  const x = useTx(TX);
  const app = useApp();
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);

  return (
    <div>
      <div className="mb-5 flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-ink text-white">
          <Crown size={26} aria-hidden="true" />
        </span>
        <div>
          <h1 className="font-display text-[32px] font-extrabold leading-tight sm:text-[38px]">{x.title}</h1>
          <p className="max-w-[60ch] text-muted">{x.sub}</p>
          <div className="mt-2">
            <QuotaPill />
          </div>
        </div>
      </div>

      <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {plans.map((p) => {
          const Icon = ICON[p.id];
          const current = app.plan === p.id;
          const hot = p.id === "personal";
          return (
            <li key={p.id} className={`${sheet} flex flex-col p-5 ${hot ? "ring-2 ring-tarp-600" : ""} ${current ? "bg-fair-50" : ""}`}>
              <div className="flex items-center gap-2">
                <span className={`grid size-10 place-items-center rounded-lg text-white ${hot ? "bg-tarp-600" : "bg-ink"}`}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h2 className="font-display text-xl font-extrabold leading-tight">{lang === "bn" ? p.nameBn : p.nameEn}</h2>
              </div>
              <p className="font-display mt-3 text-[34px] font-extrabold leading-none">{lang === "bn" ? p.priceBn : p.priceEn}</p>
              {p.id !== "basic" && <p className="mt-1 text-xs font-semibold text-muted">{x.proposed}</p>}
              <ul className="mt-3 flex-1 space-y-1.5 text-[15px]">
                {(lang === "bn" ? p.featBn : p.featEn).map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check size={18} className="mt-0.5 shrink-0 text-fair" aria-hidden="true" /> {f}
                  </li>
                ))}
              </ul>
              <div className="mt-4">
                {current ? (
                  <p className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-fair text-base font-bold text-white">
                    <Check size={18} aria-hidden="true" /> {x.current}
                  </p>
                ) : p.id === "basic" ? (
                  <button type="button" onClick={() => app.setPlan("basic")} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-ground font-semibold hover:bg-tarp-50">
                    <RotateCcw size={17} aria-hidden="true" /> {x.back}
                  </button>
                ) : p.id === "b2b" ? (
                  <button
                    type="button"
                    onClick={() => setToast({ message: x.contacted, note: x.contactedNote })}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-ink font-bold text-white hover:opacity-90"
                  >
                    <Building2 size={18} aria-hidden="true" /> {x.contact}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      app.setPlan(p.id);
                      setToast({ message: x.paid, note: x.paidNote });
                    }}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#d12053] font-bold text-white hover:bg-[#b51a47]"
                  >
                    <Wallet size={18} aria-hidden="true" /> {x.pay}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <section className={`${sheet} mt-6 p-5`}>
        <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
          <Sparkles size={20} aria-hidden="true" /> {x.who}
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px]">
          {x.whoList.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </section>
      <p className="mt-4 text-sm text-muted">{x.note}</p>
      <Toast message={toast?.message} note={toast?.note} onClose={closeToast} />
    </div>
  );
}
