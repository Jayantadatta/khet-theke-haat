// Bazar Bot "brain" for the demo: keyword rules, no AI model.
// understand(text) finds what the user wants (intent) and which item / city / market they mean.
// reply(...) builds the answer from the same local demo data the rest of the app shows.
import { num } from "../i18n";
import {
  botDemo, crops, markets, cropById, marketById, findJourney, fairRange, fairStatus,
  forecastExtra, heatmap, districts, marketsInCity, monthlySpend,
} from "./index";

// Extra names people actually type, on top of each item's Bangla and English name.
const ALIASES = {
  begun: ["বেগুন", "brinjal", "eggplant", "begun", "aubergine"],
  peyaj: ["পেঁয়াজ", "পেয়াজ", "onion", "peyaj", "piyaj"],
  kachamorich: ["মরিচ", "chili", "chilli", "morich", "lonka"],
  alu: ["আলু", "potato", "alu", "aloo"],
  tomato: ["টমেটো", "tomato"],
  fulkopi: ["ফুলকপি", "কপি", "cauliflower", "fulkopi"],
  lau: ["লাউ", "bottle gourd", "lau"],
  potol: ["পটল", "pointed gourd", "potol", "parwal"],
  rosun: ["রসুন", "garlic", "rosun"],
  ada: ["আদা", "ginger", "ada"],
  chal: ["চাল", "rice", "chal"],
  dal: ["ডাল", "lentil", "dal", "daal"],
  rui: ["রুই", "মাছ", "fish", "rui", "rohu"],
  dim: ["ডিম", "egg", "dim"],
  murgi: ["মুরগি", "মুরগী", "chicken", "broiler", "murgi"],
};
const CITY_WORDS = {
  dhaka: ["ঢাকা", "dhaka"],
  ctg: ["চট্টগ্রাম", "চিটাগাং", "chattogram", "chittagong", "ctg"],
  rajshahi: ["রাজশাহী", "rajshahi"],
};
const MARKET_WORDS = {
  kawran: ["কারওয়ান", "কাওরান", "kawran", "karwan"],
  mohammadpur: ["মোহাম্মদপুর", "mohammadpur"],
  jatrabari: ["যাত্রাবাড়ী", "jatrabari"],
  hatirpool: ["হাতিরপুল", "hatirpool"],
  reazuddin: ["রিয়াজউদ্দিন", "reazuddin"],
  chawkbazar: ["চকবাজার", "chawkbazar"],
  kazirdewri: ["কাজীর দেউড়ি", "kazir"],
  shaheb: ["সাহেব বাজার", "shaheb"],
  laxmipur: ["লক্ষ্মীপুর", "laxmipur"],
  binodpur: ["বিনোদপুর", "binodpur"],
};
const MAIN_MARKET = { dhaka: "kawran", ctg: "reazuddin", rajshahi: "shaheb" };

// Order matters: the first rule that matches wins.
const RULES = [
  ["greet", /^(hi|hello|hey|salam|assalam|হাই|হ্যালো|হেলো|সালাম|আসসালামু)/],
  ["help", /কী পার|কি পার|কী করতে|কি করতে|কী জিজ্ঞেস|কি জিজ্ঞেস|সাহায্য|help|what can you|how to use|কিভাবে ব্যবহার/],
  ["spending", /আমার .*খরচ|মাসিক|মাসে কত|spend|spent|budget|বাজেট/],
  ["sell", /বিক্রি|বেচ|পাঠা|sell|send|ship/],
  ["calc", /লাভ|break.?even|profit|হিসাব|ক্ষতি|loss/],
  ["best", /সস্তা|সাশ্রয়|কোথা(য়|য়)? ?(থেকে )?কিন|কম দাম|cheap|cheapest|where.*buy|save|saving/],
  ["forecast", /বাড়বে|কমবে|পূর্বাভাস|আগামী|সপ্তাহ|কাল |forecast|go up|go down|rise|fall|next week|tomorrow|will .* price/],
  ["fair", /ন্যায্য|fair|ঠিক দাম|বেশি নিচ্ছে|ঠকা|overcharg|cheat/],
  ["journey", /কৃষক|মধ্যস্বত্ব|ফড়িয়া|কত বাড়|কোথায় বাড়|markup|middlem|farmer|farm price|chain|পথ/],
  ["price", /দাম|price|cost|rate|কত টাকা|how much/],
];

const lower = (s) => s.toLowerCase();
// Latin words must match whole ("price" must not match "rice"); Bangla words may carry endings (আলুর, ডিমের).
const has = (text, words) => {
  const padded = ` ${text.replace(/[^a-zঀ-৿]+/gi, " ")} `;
  return words.some((w) =>
    /^[a-z ]+$/i.test(w) ? padded.includes(` ${w} `) || padded.includes(` ${w}s `) || padded.includes(` ${w}es `) : text.includes(lower(w))
  );
};

// Bangla case endings: genitive (বেগুনের, আলুর, লাউয়ের) and locative (বাজারে, ঢাকায়, রাজশাহীতে).
const VOWEL_SIGN = /[া-ৌৗ]$/;
const VOWEL_LETTER = /[অ-ঔ]$/;
export function gen(w) {
  if (VOWEL_SIGN.test(w)) return w + "র";
  if (VOWEL_LETTER.test(w)) return w + "য়ের";
  return w + "ের";
}
export function loc(w) {
  if (/[াোে]$/.test(w)) return w + "য়"; // া ো ে
  if (VOWEL_SIGN.test(w) || VOWEL_LETTER.test(w)) return w + "তে";
  return w + "ে";
}
const findKey = (text, table) => Object.keys(table).find((k) => has(text, table[k]));

export function understand(raw) {
  const text = lower(raw.trim());
  const norm = (s) => lower(s).replace(/[?？।!,.\s]/g, "");
  // the five hand-written demo questions keep their curated answers
  const scripted = botDemo.questions.find((q) => norm(q.bn) === norm(raw) || norm(q.en) === norm(raw));
  if (scripted) return { scripted };
  const crop = findKey(text, ALIASES) || crops.find((c) => text.includes(lower(c.en)) || text.includes(c.bn))?.id;
  const market = findKey(text, MARKET_WORDS);
  const city = market ? marketById(market).city : findKey(text, CITY_WORDS);
  let intent = RULES.find(([, re]) => re.test(text))?.[0];
  if (!intent && crop) intent = "price"; // "আলু?" → today's price
  return { intent: intent || "unknown", crop, city, market };
}

const ROLE = {
  bn: { farmer: "কৃষক", aratdar: "আড়তদার", wholesaler: "পাইকার", retailer: "খুচরা বিক্রেতা" },
  en: { farmer: "farmer", aratdar: "aratdar", wholesaler: "wholesaler", retailer: "retailer" },
};
const UNIT = { bn: { kg: "কেজি", piece: "পিস", hali: "হালি" }, en: { kg: "kg", piece: "piece", hali: "hali" } };
const mk = (id, L) => marketById(id)[L].split(",")[0];

/**
 * Build the bot's reply in language L.
 * Returns { kind, text, crop?, qty?, link?, deep?, list? } — `deep` answers use one free weekly report.
 */
export function reply(u, L) {
  const bn = L === "bn";
  if (u.scripted) {
    const q = u.scripted;
    return { kind: q.kind, text: bn ? q.answerBn : q.answerEn, crop: q.crop, qty: q.qty, link: q.link, deep: q.deep };
  }
  const crop = cropById(u.crop || "begun");
  const name = bn ? crop.bn : crop.en.toLowerCase(); // common noun mid-sentence in English
  const unit = UNIT[L][crop.unit];
  const city = u.city || "dhaka";
  const marketId = u.market || MAIN_MARKET[city];

  switch (u.intent) {
    case "greet":
    case "help":
      return { kind: "help", text: bn ? "আমি যা যা পারি — যেকোনোটায় চাপ দিন বা নিজের মতো লিখুন:" : "Here is what I can do — tap one or type your own question:" };

    case "spending": {
      const last = monthlySpend[monthlySpend.length - 1];
      const q = botDemo.questions.find((x) => x.kind === "spending");
      return { kind: "spending", text: bn ? q.answerBn : q.answerEn, link: "/dashboard", deep: true, last };
    }

    case "calc":
      return {
        kind: "calc",
        text: bn
          ? `${loc(name)} লাভ-ক্ষতি হিসাব করতে হিসাব যন্ত্রের "বিক্রেতা" অংশে কেনা দাম, পরিবহন ও শ্রমিক খরচ দিন — প্রতিটি বাজারে লাভ আর ব্রেক-ইভেন দাম দেখাবে।`
          : `To work out profit on ${name}, enter your buying price, transport and labour in the Calculator's Seller tab — it shows break-even and profit in every market.`,
        link: "/calculator",
      };

    case "best": {
      const qty = crop.unit === "kg" ? (crop.cat === "protein" ? 2 : 5) : 2;
      return {
        kind: "best",
        crop: crop.id,
        qty,
        deep: true,
        text: bn
          ? `আপনার এলাকা থেকে প্রতিটি বাজারের দূরত্ব আর যাতায়াত খরচ যোগ করে ${num(qty, L)} ${unit} ${gen(name)} মোট খরচ হিসাব করেছি:`
          : `I added the distance and travel cost from your area to each market and worked out the total cost of ${qty} ${unit} of ${name}:`,
      };
    }

    case "forecast": {
      const o = forecastExtra.outlook[crop.id];
      const word = o.dir === "up" ? (bn ? "বাড়তে পারে" : "may rise") : o.dir === "down" ? (bn ? "কমতে পারে" : "may fall") : bn ? "প্রায় স্থির থাকতে পারে" : "may stay about the same";
      const sign = o.dir === "down" ? "−" : o.dir === "up" ? "+" : "±";
      return {
        kind: "forecast",
        crop: crop.id,
        link: `/forecast?crop=${crop.id}`,
        text: bn
          ? `সম্ভাব্য: আগামী ৩ দিনে ${gen(name)} দাম ${word} (প্রায় ${sign}${num(o.pct3, L)}%, আস্থা ${num(o.conf3, L)}%)। কেনার ভালো দিন ${o.buyDayBn}; বেচার ভালো দিন ${o.sellDayBn}, ${loc(mk(o.sellMarket, L))}। পুরো ৭ দিনের পূর্বাভাস প্রিমিয়ামে।`
          : `Likely: ${name} prices ${word} over the next 3 days (about ${sign}${o.pct3}%, confidence ${o.conf3}%). Best day to buy: ${o.buyDayEn}; best day to sell: ${o.sellDayEn} at ${mk(o.sellMarket, L)}. The full 7-day forecast is in Premium.`,
      };
    }

    case "sell": {
      const data = heatmap[crop.id];
      const byGap = [...districts].sort((a, b) => data[b.id].supply - data[b.id].demand - (data[a.id].supply - data[a.id].demand));
      const src = byGap[0];
      const short = byGap[byGap.length - 1];
      const j = findJourney(crop.id, "kawran");
      return {
        kind: "sell",
        crop: crop.id,
        deep: true,
        link: `/heatmap?crop=${crop.id}`,
        text: bn
          ? `${loc(src.bn)} ${gen(name)} উৎপাদন সবচেয়ে বেশি, তাই সেখানে কৃষক পান কম (প্রায় ৳${num(data[src.id].farmer, L)}/${unit})। ঘাটতি সবচেয়ে বেশি ${loc(short.bn)}। ঢাকায় পাইকারি দাম প্রায় ৳${num(j.prices.wholesaler, L)}/${unit} — উদ্বৃত্ত জেলা থেকে ঢাকা বা ঘাটতির জেলায় পাঠালে লাভ বেশি।`
          : `${src.en} grows the most ${name}, so farmers there get less (about ৳${data[src.id].farmer}/${unit}). The biggest shortage is in ${short.en}. Dhaka wholesale is about ৳${j.prices.wholesaler}/${unit} — sending from a surplus district to Dhaka or a shortage district earns more.`,
      };
    }

    case "fair": {
      const r = fairRange(crop.id, city);
      const j = findJourney(crop.id, marketId);
      const st = fairStatus(j.prices.retailer, r).kind;
      const stText = { above: bn ? "সীমার উপরে — বেশি নিচ্ছে" : "above the range — overcharging", fair: bn ? "সীমার মধ্যে" : "within the range", below: bn ? "সীমার নিচে" : "below the range" }[st];
      return {
        kind: "fair",
        crop: crop.id,
        link: "/fair",
        text: bn
          ? `আজ ${loc(mk(marketId, L))} ${gen(name)} ন্যায্য খুচরা দাম ৳${num(r.low, L)}–${num(r.high, L)}/${unit} (আস্থা ${num(r.confidence, L)}%)। বিক্রি হচ্ছে ৳${num(j.prices.retailer, L)} — ${stText}।`
          : `Today the fair retail price of ${name} at ${mk(marketId, L)} is ৳${r.low}–${r.high}/${unit} (confidence ${r.confidence}%). It sells at ৳${j.prices.retailer} — ${stText}.`,
      };
    }

    case "journey": {
      const j = findJourney(crop.id, marketId);
      const b = j.jumps[j.biggest];
      return {
        kind: "journey",
        crop: crop.id,
        link: `/journey?crop=${crop.id}&market=${marketId}`,
        text: bn
          ? `${loc(mk(marketId, L))} ${name}: কৃষক পান ৳${num(j.prices.farmer, L)}, আপনি দেন ৳${num(j.prices.retailer, L)} — মোট +${num(j.totalPct, L)}%। প্রতি ১০০ টাকায় কৃষকের ভাগ ৳${num(j.farmerShare, L)}। সবচেয়ে বড় লাফ ${ROLE.bn[b.from]} থেকে ${ROLE.bn[b.to]} (+${num(b.pct, L)}%)।`
          : `${name[0].toUpperCase() + name.slice(1)} at ${mk(marketId, L)}: the farmer gets ৳${j.prices.farmer}, you pay ৳${j.prices.retailer} — +${j.totalPct}% in all. The farmer's share of every ৳100 is ৳${j.farmerShare}. The biggest jump is ${ROLE.en[b.from]} to ${ROLE.en[b.to]} (+${b.pct}%).`,
      };
    }

    case "price": {
      const rows = marketsInCity(city)
        .map((m) => ({ m, p: findJourney(crop.id, m.id)?.prices.retailer }))
        .filter((r) => r.p != null)
        .sort((a, b) => a.p - b.p);
      const list = rows.map((r) => `${r.m[L].split(",")[0]} ৳${num(r.p, L)}`).join(bn ? ", " : ", ");
      return {
        kind: "price",
        crop: crop.id,
        link: `/compare?city=${city}&crop=${crop.id}`,
        text: bn
          ? `আজ ${gen(name)} খুচরা দাম (প্রতি ${unit}): ${list}। সবচেয়ে কম ${loc(rows[0].m.bn.split(",")[0])}।`
          : `Today's retail price of ${name} (per ${unit}): ${list}. Cheapest at ${rows[0].m.en.split(",")[0]}.`,
      };
    }

    default:
      return {
        kind: "help",
        text: bn
          ? "দুঃখিত, প্রশ্নটা পুরো বুঝিনি। কোনো পণ্যের নাম লিখে জিজ্ঞেস করুন — যেমন “আলু কোথায় সস্তা?”, “পেঁয়াজের দাম বাড়বে?” বা “ডিমের ন্যায্য দাম কত?” এগুলো আমি পারি:"
          : "Sorry, I didn't fully understand. Ask with an item name — like “Where are potatoes cheapest?”, “Will onion prices rise?” or “Fair price of eggs?” Here is what I can do:",
      };
  }
}

export const KNOWN_ITEMS = crops.length;
export const KNOWN_MARKETS = markets.length;
