import { createContext, useContext, useEffect, useState } from "react";

const dict = {
  bn: {
    appName: "ক্ষেত থেকে হাট",
    appSub: "Field to Market",
    tagline: "খামার থেকে প্লেট, প্রতিটি টাকা দৃশ্যমান",
    demoBanner: "ডেমো মকআপ — সব সংখ্যা নমুনা তথ্য",
    skip: "মূল অংশে যান",
    navLabel: "প্রধান মেনু",
    nav: { home: "হোম", journey: "দামের পথ", enter: "দাম দিন", forecast: "পূর্বাভাস", traders: "ব্যবসায়ী", about: "পরিচিতি" },
    roles: { farmer: "কৃষক", aratdar: "আড়তদার", wholesaler: "পাইকার", retailer: "খুচরা বিক্রেতা", consumer: "ক্রেতা" },
    rolesShort: { farmer: "কৃষক", aratdar: "আড়তদার", wholesaler: "পাইকার", retailer: "খুচরা", consumer: "ক্রেতা" },
    yard: {
      unit: (u) => `১ ক্রেট = ৳${u}`,
      aria: (f, r, p) => `কৃষকের ৳${f} থেকে খুচরায় ৳${r}, মোট +${p}%`,
    },
    perKg: "প্রতি কেজি",
    home: {
      searchPh: "সবজি খুঁজুন: বেগুন, পেঁয়াজ…",
      heroLead: "কৃষক থেকে আড়তদার, পাইকার হয়ে দোকান — প্রতিটি ধাপে সবজির দাম কত বাড়ে, এক নজরে দেখুন।",
      heroFact: (crop, market, f, r) => `আজ ${market}-এ ${crop}: কৃষক পান ৳${f}, আপনি দেন ৳${r}`,
      ctaJourney: "দামের পথ দেখুন",
      ctaAdd: "দাম জানান",
      buyDoor: "আমি কিনি",
      buyDoorSub: "বাজারে ন্যায্য দাম দিচ্ছি কি না দেখুন",
      sellDoor: "আমি বিক্রি করি",
      sellDoorSub: "দাম জানান, কবে বিক্রি করবেন দেখুন",
      previewTitle: "আজকের দামের পথ",
      previewTotal: "মোট বৃদ্ধি",
      searchLabel: "কোন সবজির দাম দেখবেন?",
      noMatch: "এই নামে কোনো সবজি পাওয়া যায়নি। বেগুন, পেঁয়াজ, কাঁচামরিচ, আলু বা টমেটো লিখুন।",
      topTitle: "আজকের সবচেয়ে বেশি দাম বৃদ্ধি",
      topSub: "কৃষকের দাম থেকে খুচরা দামে",
      farmerGets: "কৃষক পান",
      youPay: "আপনি দেন",
      see: "পুরো পথ দেখুন",
      ctaEnter: "আপনি কি দাম জানেন? জানিয়ে দিন",
      ctaEnterSub: "কৃষক, আড়তদার, পাইকার, দোকানি বা ক্রেতা — সবাই দাম দিতে পারেন",
    },
    journey: {
      title: "দামের পথ",
      crop: "সবজি",
      market: "বাজার",
      from: "উৎস",
      startPrice: "শুরুর দাম, খেতে",
      total: "খামার থেকে খুচরায় মোট বৃদ্ধি",
      share: "আপনার প্রতি ১০০ টাকায় কৃষক পান",
      biggest: "সবচেয়ে বড় লাফ",
      where: "প্রতি ১০০ টাকা কোথায় যায়",
      reports: "জন আজ দাম জানিয়েছেন",
      date: "তারিখ",
      youPayHere: "ক্রেতা এই দামে কেনেন",
      gainLabel: "বেশি",
    },
    enter: {
      title: "দাম জানিয়ে দিন",
      sub: "আপনি যে দামে কিনেছেন বা বিক্রি করেছেন",
      micLabel: "বলুন: 'বেগুন, ৩০ টাকা কেজি'",
      micListening: "শুনছি…",
      micDone: "ফর্ম পূরণ হয়েছে — যাচাই করে জমা দিন",
      micNote: "ভয়েস প্রিভিউ (ডেমো) — কোনো শব্দ রেকর্ড হয় না",
      or: "অথবা নিজে লিখুন",
      role: "আপনি কে?",
      crop: "সবজি",
      market: "বাজার / এলাকা",
      price: "দাম (টাকা / কেজি)",
      pricePh: "যেমন ৩০",
      date: "তারিখ",
      submit: "দাম জমা দিন",
      needPrice: "দাম লিখুন (১ থেকে ১০০০ টাকার মধ্যে)",
      success: "ধন্যবাদ! আপনার দাম জমা হয়েছে।",
      successNote: "ডেমো: কোথাও পাঠানো হয়নি",
    },
    forecast: {
      title: "কৃষকের পূর্বাভাস",
      sub: "আগামী ৭ দিনে আপনার সবজির দাম কেমন হতে পারে",
      actual: "গত ৩০ দিনের দাম",
      predicted: "আগামী ৭ দিন (পূর্বাভাস)",
      chartTitle: "কৃষক পর্যায়ের দাম (টাকা/কেজি)",
      bestTime: "বিক্রির সেরা সময়",
      expected: "সম্ভাব্য দাম",
      confidence: "নির্ভরযোগ্যতা",
      why: "কেন এই পরামর্শ",
      today: "আজ",
    },
    traders: {
      title: "ন্যায্য ব্যবসায়ী",
      sub: "যাঁরা নিয়মিত সঠিক দাম জানান, তাঁরা যাচাইকৃত ব্যাজ পান",
      verified: "ন্যায্য ব্যবসায়ী",
      notVerified: "যাচাই চলছে",
      trust: "আস্থা স্কোর",
      reports: "দাম জানিয়েছেন",
      vsAvg: "বাজার গড়ের তুলনায়",
      flagTitle: "⚠ সন্দেহজনক দাম — AI দ্বারা চিহ্নিত (ডেমো)",
      flagBody: (crop, r, a) => `${crop}: জানানো দাম ৳${r}/কেজি, বাজার গড় ৳${a}/কেজি।`,
      flagZ: "স্বাভাবিকের চেয়ে অনেক দূরে (z-score)",
      fictional: "সব নাম কাল্পনিক, শুধু ডেমোর জন্য।",
      times: "বার",
    },
    about: {
      title: "ক্ষেত থেকে হাট সম্পর্কে",
      problemT: "সমস্যা",
      problem:
        "মাঠ থেকে শহরের বাজারে আসতে সবজির দাম কয়েক গুণ বেড়ে যায়। কৃষক কম দাম পান, ক্রেতা বেশি দেন — আর মাঝে কোথায় কত টাকা যোগ হলো, কেউ দেখতে পান না।",
      verifyNote: "সমস্যার পরিসংখ্যান যাচাইয়ের জন্য উৎস যোগ করা হবে (যেমন কৃষি বিপণন অধিদপ্তর, টিসিবি)।",
      howT: "কীভাবে কাজ করে",
      steps: [
        ["দাম জানান", "কৃষক থেকে ক্রেতা — সবাই কেনা-বেচার দাম দেন, লিখে বা বলে।"],
        ["যাচাই", "একই বাজারের অন্যদের দামের সাথে মিলিয়ে ভুল বা ভুয়া দাম আলাদা করা হয়।"],
        ["দামের পথ", "প্রতিটি ধাপে কত বাড়ল, শতাংশসহ এক নজরে দেখা যায়।"],
        ["পূর্বাভাস", "কৃষক জানতে পারেন কবে, কোন বাজারে বিক্রি করলে ভালো দাম মিলবে।"],
        ["ন্যায্য ব্যবসায়ী", "সৎ ব্যবসায়ীরা আস্থা স্কোর ও ব্যাজ পান, ক্রেতারা তাঁদের বেছে নেন।"],
      ],
      sdgT: "জাতিসংঘ টেকসই উন্নয়ন লক্ষ্য",
      sdg2c: "খাদ্যপণ্যের বাজার ঠিকভাবে চলা ও বাজার তথ্য সময়মতো পাওয়া নিশ্চিত করা, যাতে দামের অস্থিরতা কমে।",
      sdg23: "ক্ষুদ্র কৃষকের আয় ও বাজারে প্রবেশাধিকার বাড়ানো।",
      teamT: "আমাদের দল",
      member: "দলের সদস্য",
      roleTbd: "ভূমিকা নির্ধারণ হবে",
      statusT: "বর্তমান অবস্থা",
      status:
        "এটি রাউন্ড ১-এর জন্য শুধু স্ট্যাটিক ফ্রন্টএন্ড মকআপ। ব্যাকএন্ড, ডাটাবেস ও AI অফিসিয়াল বিল্ড পর্বে (১১–২০ ডিসেম্বর) তৈরি হবে।",
    },
    aiPreview: "AI প্রিভিউ (ডেমো ডেটা)",
    langSwitch: "English",
  },
  en: {
    appName: "Khet Theke Haat",
    appSub: "Field to Market",
    tagline: "Farm to plate, every taka visible",
    demoBanner: "Demo mockup — all numbers are sample data",
    skip: "Skip to main content",
    navLabel: "Main menu",
    nav: { home: "Home", journey: "Journey", enter: "Add price", forecast: "Forecast", traders: "Traders", about: "About" },
    roles: { farmer: "Farmer", aratdar: "Aratdar", wholesaler: "Wholesaler", retailer: "Retailer", consumer: "Consumer" },
    rolesShort: { farmer: "Farmer", aratdar: "Aratdar", wholesaler: "Wholesaler", retailer: "Retailer", consumer: "Consumer" },
    yard: {
      unit: (u) => `1 crate = ৳${u}`,
      aria: (f, r, p) => `From the farmer's ৳${f} to ৳${r} at retail, +${p}% in total`,
    },
    perKg: "per kg",
    home: {
      searchPh: "Search a crop: brinjal, onion…",
      heroLead: "From farmer to aratdar, wholesaler and shop — see how much a vegetable's price rises at every step.",
      heroFact: (crop, market, f, r) => `Today at ${market}, ${crop}: the farmer gets ৳${f}, you pay ৳${r}`,
      ctaJourney: "See the price journey",
      ctaAdd: "Add a price",
      buyDoor: "I buy",
      buyDoorSub: "Check if you are paying a fair price",
      sellDoor: "I sell",
      sellDoorSub: "Report a price, see when to sell",
      previewTitle: "Today's price journey",
      previewTotal: "Total markup",
      searchLabel: "Which vegetable's price?",
      noMatch: "No crop with that name. Try brinjal, onion, green chili, potato or tomato.",
      topTitle: "Today's biggest markups",
      topSub: "From farmer price to retail price",
      farmerGets: "Farmer gets",
      youPay: "You pay",
      see: "See full journey",
      ctaEnter: "Know a price? Share it",
      ctaEnterSub: "Farmers, aratdars, wholesalers, shops and shoppers can all add prices",
    },
    journey: {
      title: "Price Journey",
      crop: "Crop",
      market: "Market",
      from: "Source",
      startPrice: "Starting price, at the farm",
      total: "Total farm-to-retail markup",
      share: "Of every ৳100 you pay, the farmer gets",
      biggest: "Biggest jump",
      where: "Where every ৳100 goes",
      reports: "people reported prices today",
      date: "Date",
      youPayHere: "Consumers buy at this price",
      gainLabel: "more",
    },
    enter: {
      title: "Add a price",
      sub: "The price you bought or sold at",
      micLabel: "Say: 'Brinjal, 30 taka a kilo'",
      micListening: "Listening…",
      micDone: "Form filled — check it and submit",
      micNote: "Voice preview (demo) — no audio is recorded",
      or: "or type it yourself",
      role: "Who are you?",
      crop: "Crop",
      market: "Market / location",
      price: "Price (taka / kg)",
      pricePh: "e.g. 30",
      date: "Date",
      submit: "Submit price",
      needPrice: "Enter a price (1 to 1000 taka)",
      success: "Thank you! Your price was submitted.",
      successNote: "Demo: nothing was sent anywhere",
    },
    forecast: {
      title: "Farmer Forecast",
      sub: "How your crop's price may move in the next 7 days",
      actual: "Last 30 days",
      predicted: "Next 7 days (forecast)",
      chartTitle: "Farm-level price (taka/kg)",
      bestTime: "Best time to sell",
      expected: "expected",
      confidence: "Confidence",
      why: "Why this advice",
      today: "Today",
    },
    traders: {
      title: "Fair Traders",
      sub: "Traders who report honest prices earn a verified badge",
      verified: "Fair trader",
      notVerified: "Under review",
      trust: "Trust score",
      reports: "Prices reported",
      vsAvg: "vs market average",
      flagTitle: "⚠ Suspicious price flagged by AI (demo)",
      flagBody: (crop, r, a) => `${crop}: reported ৳${r}/kg, market average ৳${a}/kg.`,
      flagZ: "Far from normal (z-score)",
      fictional: "All names are fictional, for demo only.",
      times: "times",
    },
    about: {
      title: "About Khet Theke Haat",
      problemT: "The problem",
      problem:
        "Between the field and the city market, vegetable prices multiply. Farmers get too little, consumers pay too much — and nobody can see where along the chain the money is added.",
      verifyNote: "Problem statistics will be cited from verified sources (e.g. Department of Agricultural Marketing, TCB).",
      howT: "How it works",
      steps: [
        ["Report", "Everyone from farmer to consumer enters the price they traded at — by typing or speaking."],
        ["Check", "Each price is compared with others from the same market so wrong or fake prices stand out."],
        ["Journey", "See how much the price rises at each step, with percentages, at a glance."],
        ["Forecast", "Farmers see when and where to sell for a better price."],
        ["Fair traders", "Honest traders earn a trust score and badge; shoppers can choose them."],
      ],
      sdgT: "UN Sustainable Development Goals",
      sdg2c: "Ensure food commodity markets work properly and give timely access to market information, to limit extreme price volatility.",
      sdg23: "Raise the incomes and market access of small-scale farmers.",
      teamT: "Our team",
      member: "Team member",
      roleTbd: "Role to be decided",
      statusT: "Status",
      status:
        "Static frontend mockup for Round 1. Backend, database and AI will be built during the official build phase (Dec 11–20).",
    },
    aiPreview: "AI preview (demo data)",
    langSwitch: "বাংলা",
  },
};

const LangContext = createContext(null);

function readSaved() {
  try {
    const v = localStorage.getItem("ftm-lang");
    return v === "en" || v === "bn" ? v : "bn";
  } catch {
    return "bn";
  }
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(readSaved);
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("ftm-lang", lang);
    } catch {
      /* storage blocked: language still works for this visit */
    }
  }, [lang]);
  const toggle = () => setLang((l) => (l === "bn" ? "en" : "bn"));
  return <LangContext.Provider value={{ lang, t: dict[lang], toggle }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
/** Show a number with Bangla digits when the language is Bangla. Display only. */
export function num(value, lang) {
  const s = String(value);
  return lang === "bn" ? s.replace(/[0-9]/g, (d) => BN_DIGITS[d]) : s;
}

const MONTHS = {
  bn: ["জানু", "ফেব্রু", "মার্চ", "এপ্রি", "মে", "জুন", "জুলাই", "আগ", "সেপ্টে", "অক্টো", "নভে", "ডিসে"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
/** "2026-12-10" -> "10 Dec" / "১০ ডিসে" */
export function shortDate(iso, lang) {
  const [, m, d] = iso.split("-").map(Number);
  return `${num(d, lang)} ${MONTHS[lang][m - 1]}`;
}

/** Pick the bn/en field of a mock record: label(crop, "bn") -> crop.bn */
export function label(obj, lang) {
  return obj[lang];
}
