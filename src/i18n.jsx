import { createContext, useContext, useEffect, useState } from "react";

const dict = {
  bn: {
    appName: "ক্ষেত থেকে হাট",
    appSub: "Field to Market",
    tagline: "খামার থেকে প্লেট, প্রতিটি টাকা দৃশ্যমান",
    demoBanner: "সবসময় গ্রাহক এবং কৃষকের পাশে",
    skip: "মূল অংশে যান",
    navLabel: "প্রধান মেনু",
    nav: { home: "হোম", journey: "দামের পথ", compare: "তুলনা", fair: "ন্যায্য দাম", enter: "দাম দিন", forecast: "পূর্বাভাস", traders: "ব্যবসায়ী", about: "পরিচিতি", more: "আরও" },
    roles: { farmer: "কৃষক", aratdar: "আড়তদার", wholesaler: "পাইকার", retailer: "খুচরা বিক্রেতা", consumer: "ক্রেতা" },
    rolesShort: { farmer: "কৃষক", aratdar: "আড়তদার", wholesaler: "পাইকার", retailer: "খুচরা", consumer: "ক্রেতা" },
    yard: {
      unit: (u) => `১ ক্রেট = ৳${u}`,
      aria: (f, r, p) => `কৃষকের ৳${f} থেকে খুচরায় ৳${r}, মোট +${p}%`,
    },
    perKg: "প্রতি কেজি",
    home: {
      searchPh: "পণ্য খুঁজুন: বেগুন, চাল, ডিম…",
      heroLead: "কৃষক থেকে আড়তদার, পাইকার হয়ে দোকান — প্রতিটি ধাপে সবজির দাম কত বাড়ে, এক নজরে দেখুন।",
      heroFact: (crop, market, f, r) => `আজ ${market}-এ ${crop}: কৃষক পান ৳${f}, আপনি দেন ৳${r}`,
      ctaJourney: "দামের পথ দেখুন",
      ctaAdd: "দাম জানান",
      buyDoor: "আমি কিনি",
      buyDoorSub: "শহরের সব বাজারের দাম মিলিয়ে সঠিক জায়গায় কিনুন",
      sellDoor: "আমি বিক্রি করি",
      sellDoorSub: "দাম জানান, কবে বিক্রি করবেন দেখুন",
      previewTitle: "আজকের দামের পথ",
      previewTotal: "মোট বৃদ্ধি",
      searchLabel: "কোন পণ্যের দাম দেখবেন?",
      noMatch: "এই নামে কোনো পণ্য পাওয়া যায়নি। যেমন বেগুন, চাল, ডাল, ডিম বা রুই মাছ লিখুন।",
      govTitle: "ন্যায্য দাম বোর্ড",
      govSub: "সরকার ও বাজার মনিটরিং দলের জন্য: কোন বাজারে দাম ন্যায্য সীমার বেশি",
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
      crop: "পণ্য",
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
      micLabel: "বলুন: 'বেগুন, ৫৫ টাকা কেজি'",
      micListening: "শুনছি…",
      micDone: "ফর্ম পূরণ হয়েছে — যাচাই করে জমা দিন",
      micNote: "ভয়েস প্রিভিউ (ডেমো) — কোনো শব্দ রেকর্ড হয় না",
      or: "অথবা নিজে লিখুন",
      role: "আপনি কে?",
      crop: "পণ্য",
      market: "বাজার / এলাকা",
      price: (u) => `দাম (টাকা / ${u})`,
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
    },
    units: { kg: "কেজি", piece: "পিস", hali: "হালি" },
    priceSrc: {
      report: "খুচরা দাম: সংবাদপত্রের বাজার প্রতিবেদন, ৩–৪ ডিসেম্বর ২০২৬",
      partial: "খুচরা দাম: কিছু পণ্য বাজার প্রতিবেদন থেকে, বাকিগুলো আনুমানিক",
      estimate: "খুচরা দাম আনুমানিক, ঢাকার বাজার প্রতিবেদনের ভিত্তিতে",
      chain: "কৃষক, আড়তদার ও পাইকারের দাম আনুমানিক",
    },
    cats: { veg: "সবজি", spice: "মসলা", grain: "চাল-ডাল", protein: "মাছ-ডিম-মাংস" },
    status: { above: "ন্যায্যের বেশি", fair: "ন্যায্য দাম", below: "ন্যায্যের কম" },
    compare: {
      title: "বাজারে বাজারে দাম তুলনা",
      city: "শহর",
      buyHere: "এখানে কিনুন",
      rankSub: (n) => `শহরের ${n}টি বাজার, সবচেয়ে সস্তা আগে`,
      lowest: "সবচেয়ে কম",
      spread: (c, d, n, u, p) => `${c}-এ কিনলে ${d}-এর চেয়ে প্রতি ${u}-এ ৳${n} কম (${p}% সাশ্রয়)`,
      same: "সব বাজারে দাম সমান",
      leader: (m, n, total) => `সব মিলিয়ে ${m} সবচেয়ে সাশ্রয়ী: ${total}টির মধ্যে ${n}টি পণ্যে এখানে দাম সবচেয়ে কম`,
      marketA: "বাজার ১",
      marketB: "বাজার ২",
      retail: "খুচরা দাম",
      farmer: "কৃষক পান",
      fairLabel: "ন্যায্য দামের সীমা",
      allTitle: "দুই বাজার মুখোমুখি, সব পণ্যে",
      allSub: (a, na, b, nb, total) => `${total}টি পণ্যের মধ্যে ${a}-এ ${na}টি সস্তা, ${b}-এ ${nb}টি সস্তা`,
      cheaper: "সস্তা",
    },
    fair: {
      title: "ন্যায্য দাম বোর্ড",
      sub: "সরকার ও বাজার মনিটরিং দলের জন্য: প্রতিটি পণ্যের ন্যায্য খুচরা দাম আর কোন বাজার তার বেশি নিচ্ছে",
      city: "শহর",
      above: "ন্যায্যের বেশি",
      within: "ন্যায্য সীমায়",
      below: "ন্যায্যের কম",
      prices: "টি দাম",
      range: "ন্যায্য দাম",
      basis: "পাইকারি দাম ও গত মাসের প্রবণতা থেকে অনুমান",
      confidence: "নির্ভরযোগ্যতা",
    },
    more: {
      title: "আরও",
      forecast: "কৃষকের জন্য: আগামী ৭ দিনের দাম ও বিক্রির সেরা সময়",
      traders: "আস্থা স্কোর ও সন্দেহজনক দামের সতর্কতা",
      about: "সমস্যা, কীভাবে কাজ করে, SDG ও দল",
    },
    aiPreview: "AI প্রিভিউ (ডেমো ডেটা)",
    langSwitch: "English",
  },
  en: {
    appName: "Khet Theke Haat",
    appSub: "Field to Market",
    tagline: "Farm to plate, every taka visible",
    demoBanner: "Always beside consumers and farmers",
    skip: "Skip to main content",
    navLabel: "Main menu",
    nav: { home: "Home", journey: "Journey", compare: "Compare", fair: "Fair price", enter: "Add price", forecast: "Forecast", traders: "Traders", about: "About", more: "More" },
    roles: { farmer: "Farmer", aratdar: "Aratdar", wholesaler: "Wholesaler", retailer: "Retailer", consumer: "Consumer" },
    rolesShort: { farmer: "Farmer", aratdar: "Aratdar", wholesaler: "Wholesaler", retailer: "Retailer", consumer: "Consumer" },
    yard: {
      unit: (u) => `1 crate = ৳${u}`,
      aria: (f, r, p) => `From the farmer's ৳${f} to ৳${r} at retail, +${p}% in total`,
    },
    perKg: "per kg",
    home: {
      searchPh: "Search an item: brinjal, rice, eggs…",
      heroLead: "From farmer to aratdar, wholesaler and shop — see how much a vegetable's price rises at every step.",
      heroFact: (crop, market, f, r) => `Today at ${market}, ${crop}: the farmer gets ৳${f}, you pay ৳${r}`,
      ctaJourney: "See the price journey",
      ctaAdd: "Add a price",
      buyDoor: "I buy",
      buyDoorSub: "Compare every market in your city and buy at the right one",
      sellDoor: "I sell",
      sellDoorSub: "Report a price, see when to sell",
      previewTitle: "Today's price journey",
      previewTotal: "Total markup",
      searchLabel: "Which item's price?",
      noMatch: "No item with that name. Try brinjal, rice, lentil, eggs or rui fish.",
      govTitle: "Fair-price board",
      govSub: "For government and market monitors: where prices sit above the fair range",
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
      crop: "Item",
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
      micLabel: "Say: 'Brinjal, 55 taka a kilo'",
      micListening: "Listening…",
      micDone: "Form filled — check it and submit",
      micNote: "Voice preview (demo) — no audio is recorded",
      or: "or type it yourself",
      role: "Who are you?",
      crop: "Item",
      market: "Market / location",
      price: (u) => `Price (taka / ${u})`,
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
    },
    units: { kg: "kg", piece: "piece", hali: "hali (4)" },
    priceSrc: {
      report: "Retail price: newspaper market reports, 3–4 Dec 2026",
      partial: "Retail price: some items from market reports, the rest estimated",
      estimate: "Retail price estimated from Dhaka market reports",
      chain: "Farmer, aratdar and wholesaler prices are estimates",
    },
    cats: { veg: "Vegetables", spice: "Spices", grain: "Rice & lentils", protein: "Fish, eggs & meat" },
    status: { above: "Above fair", fair: "Fair price", below: "Below fair" },
    compare: {
      title: "Compare markets",
      city: "City",
      buyHere: "Buy here",
      rankSub: (n) => `${n} markets in this city, cheapest first`,
      lowest: "Lowest",
      spread: (c, d, n, u, p) => `Buying at ${c} costs ৳${n} less per ${u} than ${d} (${p}% saving)`,
      same: "Same price in every market",
      leader: (m, n, total) => `Overall, ${m} is the cheapest market: lowest price on ${n} of ${total} items`,
      marketA: "Market 1",
      marketB: "Market 2",
      retail: "Retail price",
      farmer: "Farmer gets",
      fairLabel: "Fair price range",
      allTitle: "Two markets head to head",
      allSub: (a, na, b, nb, total) => `Of ${total} items, ${na} are cheaper at ${a} and ${nb} at ${b}`,
      cheaper: "cheaper",
    },
    fair: {
      title: "Fair-price board",
      sub: "For government and market monitors: each item's fair retail price, and which markets charge more",
      city: "City",
      above: "Above fair",
      within: "Within fair range",
      below: "Below fair",
      prices: " prices",
      range: "Fair price",
      basis: "Estimated from wholesale prices and last month's trend",
      confidence: "Confidence",
    },
    more: {
      title: "More",
      forecast: "For farmers: next 7 days' prices and the best time to sell",
      traders: "Trust scores and suspicious-price alerts",
      about: "The problem, how it works, SDG and team",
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
