// All data comes from the local mock file. No network, no database.
// Only display arithmetic happens here (percent change between two given prices).
import mock from "./mock.json";

export const { crops, markets, journeys, forecasts, traders, today } = mock;

export const STEP_ROLES = ["farmer", "aratdar", "wholesaler", "retailer"];

export const cropById = (id) => crops.find((c) => c.id === id);
export const marketById = (id) => markets.find((m) => m.id === id);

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
