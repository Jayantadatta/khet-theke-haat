// All data comes from the local mock file. No network, no database.
// Only display arithmetic happens here (percent change between two given prices).
import mock from "./mock.json";

export const { crops, markets, journeys, forecasts, traders, today, cities, fairPrices } = mock;

export const CATEGORIES = ["veg", "spice", "grain", "protein"];

export const STEP_ROLES = ["farmer", "aratdar", "wholesaler", "retailer"];

export const cropById = (id) => crops.find((c) => c.id === id);
export const marketById = (id) => markets.find((m) => m.id === id);

export const cityById = (id) => cities.find((c) => c.id === id);
export const marketsInCity = (cityId) => markets.filter((m) => m.city === cityId);

const pct = (from, to) => Math.round(((to - from) / from) * 100);

/** Turn one mock journey into display steps with % increase on each arrow. */
export function describeJourney(j) {
  const steps = STEP_ROLES.map((role) => ({ role, price: j.prices[role] }));
  const jumps = steps.slice(1).map((s, i) => ({
    from: steps[i].role,
    to: s.role,
    add: s.price - steps[i].price,
    pct: pct(steps[i].price, s.price),
  }));
  const biggest = jumps.reduce((best, x, i) => (x.add > jumps[best].add ? i : best), 0);
  const farmer = j.prices.farmer;
  const retail = j.prices.retailer;
  return {
    ...j,
    steps,
    jumps,
    biggest,
    totalPct: pct(farmer, retail),
    farmerShare: Math.round((farmer / retail) * 100),
  };
}

export function findJourney(cropId, marketId) {
  const j = journeys.find((x) => x.crop === cropId && x.market === marketId);
  return j ? describeJourney(j) : null;
}

/** Home: the 3 largest farm-to-retail markups today, one per crop. */
export function topMarkups(n = 3) {
  const all = journeys.map(describeJourney).sort((a, b) => b.totalPct - a.totalPct);
  const seen = new Set();
  return all.filter((j) => !seen.has(j.crop) && seen.add(j.crop)).slice(0, n);
}

/** The AI-preview fair retail range for an item in a city (literal mock values). */
export const fairRange = (cropId, cityId) => fairPrices[cropId]?.[cityId];

/** Where a retail price sits against the fair range. Display comparison only. */
export function fairStatus(price, range) {
  if (price > range.high) return { kind: "above", pct: pct(range.high, price) };
  if (price < range.low) return { kind: "below", pct: pct(price, range.low) };
  return { kind: "fair", pct: 0 };
}

/** Crate value for the crate yard: the smallest step that keeps a pile at 12 crates or fewer. */
export function crateUnit(retail) {
  return [5, 10, 20, 25, 50].find((u) => retail / u <= 12) ?? 50;
}

// ---------- extra demo data (all local JSON; see README "Demo data")
import sourcesData from "./sources.json";
import distancesData from "./distances.json";
import botDemo from "./botDemo.json";
import purchasesData from "./purchases.json";
import usersData from "./users.json";
import heatmapData from "./heatmap.json";
import weatherData from "./weather.json";
import forecastExtra from "./forecastExtra.json";
import plansData from "./plans.json";

export { botDemo, forecastExtra };
export const plans = plansData.plans;
export const users = usersData.users;
export const recentReports = usersData.recentReports;
export const purchases = purchasesData.items;
export const monthlySpend = purchasesData.monthly;
export const weather = weatherData.days;
export const districts = heatmapData.districts;
export const heatmap = heatmapData.items;
export const areas = distancesData.areas;
export const SELLER_ROLES = ["farmer", "aratdar", "wholesaler", "retailer"];

export const userByRole = (role) => users.find((u) => u.role === role);
export const areaById = (id) => areas.find((a) => a.id === id);
export const areasInCity = (cityId) => areas.filter((a) => a.city === cityId);
export const districtById = (id) => districts.find((d) => d.id === id);
export const sourcesFor = (cropId) => sourcesData.items[cropId];

/**
 * The price chain when the item comes from another source district.
 * Display arithmetic only: the main source keeps the journey's own numbers; another district
 * shifts the farmer price by its difference and every later step by the extra transport cost.
 */
export function sourceJourney(cropId, marketId, sourceIdx = 0) {
  const j = findJourney(cropId, marketId);
  const list = sourcesFor(cropId);
  const s = list[sourceIdx] ?? list[0];
  const s0 = list[0];
  const city = marketById(marketId).city;
  const rate = sourcesData.transportRate[cropById(cropId).unit];
  const dFarm = s.farmer - s0.farmer;
  const dMove = Math.round((s.km[city] - s0.km[city]) * rate);
  const p = j.prices;
  const prices = {
    farmer: p.farmer + dFarm,
    aratdar: p.aratdar + dFarm + dMove,
    wholesaler: p.wholesaler + dFarm + dMove,
    retailer: p.retailer + dFarm + dMove,
  };
  return { ...describeJourney({ ...j, prices }), source: s, transport: Math.round(s.km[city] * rate) };
}

/** Price × quantity + round-trip travel from an area to each market of its city. */
export function effectiveCosts(cropId, areaId, qty) {
  const area = areaById(areaId);
  return Object.entries(area.markets)
    .map(([marketId, { km, travel }]) => {
      const price = findJourney(cropId, marketId).prices.retailer;
      return { market: marketById(marketId), price, km, travel, goods: price * qty, total: price * qty + travel };
    })
    .sort((a, b) => a.total - b.total);
}

const DAY_MS = 86400000;
const dayOf = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay();
/**
 * Pattern reminder (demo logic): the same item bought on the same weekday in two
 * consecutive weeks. Returns one habit per item with the next date of that weekday.
 */
export function shoppingHabits(items = purchases, todayIso = today) {
  const out = [];
  const seen = new Set();
  for (const a of items)
    for (const b of items) {
      const gap = (new Date(b.date) - new Date(a.date)) / DAY_MS;
      if (a.crop === b.crop && gap === 7 && !seen.has(a.crop)) {
        seen.add(a.crop);
        const wd = dayOf(b.date);
        const ahead = (wd - dayOf(todayIso) + 7) % 7 || 7;
        const next = new Date(new Date(`${todayIso}T00:00:00Z`).getTime() + ahead * DAY_MS).toISOString().slice(0, 10);
        out.push({ crop: a.crop, weekday: wd, dates: [a.date, b.date], next, market: b.market, qty: b.qty });
      }
    }
  return out.sort((x, y) => x.next.localeCompare(y.next));
}
