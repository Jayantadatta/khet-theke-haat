import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Smartphone, KeyRound, IdCard, ShieldCheck, BadgeCheck, LogOut, LayoutDashboard, ArrowRight, Lock } from "lucide-react";
import { useLang } from "../i18n";
import { useApp } from "../state";
import { userByRole } from "../data";
import { ROLE_COLOR, ROLE_ICON } from "../components/ui";
import { useTx, field, sheet } from "../components/kit";

const ROLES = ["farmer", "aratdar", "wholesaler", "retailer", "consumer"];

const TX = {
  bn: {
    title: "লগইন",
    sub: "মোবাইল নম্বর ও OTP দিয়ে ঢুকুন (ডেমো)",
    demo: "ডেমো লগইন — কোনো SMS যায় না, কোনো তথ্য সংরক্ষণ হয় না",
    role: "আপনি কে?",
    phone: "মোবাইল নম্বর",
    phonePh: "যেকোনো নম্বর লিখুন",
    phoneErr: "অন্তত ৬ অঙ্কের একটি নম্বর লিখুন",
    sendOtp: "OTP পাঠান",
    otp: "OTP কোড",
    otpAuto: "ডেমো: OTP নিজে থেকে বসে যাবে (১২৩৪৫৬)",
    otpWait: "OTP আসছে…",
    login: "লগইন করুন",
    step: (n) => `ধাপ ${n} / ৩`,
    nidT: "NID দিয়ে যাচাই করুন",
    nidSub: "NID পাসওয়ার্ড নয় — শুধু পরিচয় যাচাইয়ের জন্য",
    nid: "NID নম্বর (ডেমো)",
    verify: "যাচাই করুন",
    verified: "যাচাই হয়েছে",
    privacy: "আপনার NID শুধু পরিচয় যাচাইয়ে ব্যবহার হবে, অন্য কেউ দেখতে পাবে না।",
    sellerNeed: "বিক্রেতাদের ন্যায্য ব্যবসায়ী ব্যাজ পেতে NID যাচাই লাগবে।",
    buyerSkip: "ক্রেতা হিসেবে চাইলে এই ধাপ বাদ দিতে পারেন।",
    skip: "এখন নয়",
    fairBadge: "ন্যায্য ব্যবসায়ী ব্যাজের জন্য যোগ্য",
    toDash: "আমার ড্যাশবোর্ড",
    logout: "লগআউট",
    loggedAs: "লগইন আছেন",
  },
  en: {
    title: "Log in",
    sub: "Sign in with your mobile number and OTP (demo)",
    demo: "Demo login — no SMS is sent and nothing is stored",
    role: "Who are you?",
    phone: "Mobile number",
    phonePh: "Type any number",
    phoneErr: "Enter a number with at least 6 digits",
    sendOtp: "Send OTP",
    otp: "OTP code",
    otpAuto: "Demo: the OTP fills in by itself (123456)",
    otpWait: "OTP arriving…",
    login: "Log in",
    step: (n) => `Step ${n} of 3`,
    nidT: "Verify with NID",
    nidSub: "NID is not a password — only for identity verification",
    nid: "NID number (demo)",
    verify: "Verify",
    verified: "Verified",
    privacy: "Your NID is only used to verify who you are. No one else can see it.",
    sellerNeed: "Sellers need NID verification to get the Fair Trader badge.",
    buyerSkip: "As a buyer you can skip this step.",
    skip: "Not now",
    fairBadge: "Eligible for the Fair Trader badge",
    toDash: "My dashboard",
    logout: "Log out",
    loggedAs: "Logged in",
  },
};

export default function Login() {
  const { t, lang } = useLang();
  const x = useTx(TX);
  const app = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(app.loggedIn ? 3 : 1);
  const [role, setRole] = useState(app.role);
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");
  const [otp, setOtp] = useState("");
  const [nid, setNid] = useState("");
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const sendOtp = (e) => {
    e.preventDefault();
    if (phone.replace(/\D/g, "").length < 6) {
      setErr(x.phoneErr);
      return;
    }
    setErr("");
    setStep(2);
    setOtp("");
    timer.current = setTimeout(() => setOtp("123456"), 1200); // demo: no SMS
  };
  const login = (e) => {
    e.preventDefault();
    if (otp.length !== 6) return;
    app.login(phone, role);
    setNid(userByRole(role).nid);
    setStep(3);
  };
  const seller = role !== "consumer";

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4">
        <h1 className="font-display text-[32px] font-extrabold leading-tight">{x.title}</h1>
        <p className="text-muted">{x.sub}</p>
        <p className="mt-2 inline-flex items-center gap-2 rounded-md bg-bamboo-100 px-2.5 py-1 text-sm font-semibold text-[#6b5320]">
          <Lock size={14} aria-hidden="true" /> {x.demo}
        </p>
      </div>

      <ol className="mb-3 grid grid-cols-3 gap-2.5" aria-label={x.step(step)}>
        {[1, 2, 3].map((n) => (
          <li key={n} className={`h-2 rounded-full ${n <= step ? "bg-tarp-600" : "bg-hair"}`} aria-current={n === step ? "step" : undefined} />
        ))}
      </ol>

      {step === 1 && (
        <form onSubmit={sendOtp} className={`${sheet} space-y-5 p-4 sm:p-6`} noValidate>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-muted">{x.role}</legend>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
              {ROLES.map((r) => {
                const Icon = ROLE_ICON[r];
                const on = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setRole(r)}
                    className={`flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-lg px-1 text-sm font-semibold leading-tight ${on ? "bg-tarp-600 text-white" : "bg-ground hover:bg-tarp-50"}`}
                  >
                    <span className="grid size-9 place-items-center rounded-md text-white" style={{ background: ROLE_COLOR[r] }}>
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    {t.roles[r]}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div>
            <label htmlFor="phone" className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-muted">
              <Smartphone size={16} aria-hidden="true" /> {x.phone}
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={x.phonePh}
              aria-invalid={!!err}
              aria-describedby={err ? "phone-err" : undefined}
              className={`${field} font-display text-xl ${err ? "ring-2 ring-jump" : ""}`}
            />
            {err && (
              <p id="phone-err" className="mt-1.5 text-sm font-semibold text-jump">
                {err}
              </p>
            )}
          </div>
          <button type="submit" className="flex min-h-14 w-full items-center justify-center gap-2 rounded-lg bg-tarp-600 text-lg font-bold text-white hover:bg-tarp-700">
            <KeyRound size={20} aria-hidden="true" /> {x.sendOtp}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={login} className={`${sheet} space-y-4 p-4 sm:p-6`}>
          <div>
            <label htmlFor="otp" className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-muted">
              <KeyRound size={16} aria-hidden="true" /> {x.otp}
            </label>
            <input
              id="otp"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder={x.otpWait}
              className={`${field} font-display text-center text-3xl tracking-[0.4em]`}
            />
            <p className="mt-1.5 text-sm text-muted" aria-live="polite">
              {otp ? x.otpAuto : x.otpWait}
            </p>
          </div>
          <button
            type="submit"
            disabled={otp.length !== 6}
            className="flex min-h-14 w-full items-center justify-center gap-2 rounded-lg bg-tarp-600 text-lg font-bold text-white hover:bg-tarp-700 disabled:opacity-50"
          >
            {x.login} <ArrowRight size={20} aria-hidden="true" />
          </button>
        </form>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <section className={`${sheet} flex items-center gap-3 p-4`}>
            {(() => {
              const Icon = ROLE_ICON[app.role];
              return (
                <span className="grid size-12 shrink-0 place-items-center rounded-lg text-white" style={{ background: ROLE_COLOR[app.role] }}>
                  <Icon size={24} aria-hidden="true" />
                </span>
              );
            })()}
            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted">{x.loggedAs}</p>
              <p className="font-semibold">
                {lang === "bn" ? app.user.nameBn : app.user.nameEn} · {t.roles[app.role]}
              </p>
              <p className="text-sm text-muted">{app.phone || app.user.phone}</p>
            </div>
            {app.verified && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-fair-50 px-2 py-1 text-sm font-bold text-fair">
                <BadgeCheck size={16} aria-hidden="true" /> {x.verified}
              </span>
            )}
          </section>

          <section className={`${sheet} space-y-3 p-4 sm:p-6`}>
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold">
              <IdCard size={22} aria-hidden="true" /> {x.nidT}
            </h2>
            <p className="text-sm text-muted">{x.nidSub}</p>
            <p className="text-[15px] font-semibold">{seller || app.isSeller ? x.sellerNeed : x.buyerSkip}</p>
            {app.verified ? (
              <p className="flex items-center gap-2 rounded-lg bg-fair-50 p-3 font-bold text-fair">
                <ShieldCheck size={22} aria-hidden="true" /> {x.verified}
                {app.isSeller && <span className="font-semibold">· {x.fairBadge}</span>}
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  app.verify();
                }}
                className="space-y-3"
              >
                <div>
                  <label htmlFor="nid" className="mb-1.5 block text-sm font-semibold text-muted">
                    {x.nid}
                  </label>
                  <input id="nid" value={nid} onChange={(e) => setNid(e.target.value)} placeholder="0000-DEMO-1234" className={`${field} font-display text-xl`} />
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="submit" className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-tarp-600 px-4 font-bold text-white hover:bg-tarp-700">
                    <ShieldCheck size={20} aria-hidden="true" /> {x.verify}
                  </button>
                  {!app.isSeller && (
                    <button type="button" onClick={() => navigate("/dashboard")} className="min-h-12 rounded-lg bg-ground px-4 font-semibold hover:bg-tarp-50">
                      {x.skip}
                    </button>
                  )}
                </div>
              </form>
            )}
            <p className="flex items-start gap-2 text-sm text-muted">
              <Lock size={15} className="mt-0.5 shrink-0" aria-hidden="true" /> {x.privacy}
            </p>
          </section>

          <div className="flex flex-wrap gap-2">
            <Link to="/dashboard" className="press flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-tarp-600 px-4 font-bold text-white hover:bg-tarp-700">
              <LayoutDashboard size={20} aria-hidden="true" /> {x.toDash}
            </Link>
            <button
              type="button"
              onClick={() => {
                app.logout();
                setStep(1);
                setPhone("");
              }}
              className="flex min-h-12 items-center gap-2 rounded-lg bg-ground px-4 font-semibold hover:bg-tarp-50"
            >
              <LogOut size={18} aria-hidden="true" /> {x.logout}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
