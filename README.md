# Field to Market (FTM) — ক্ষেত থেকে হাট

**Category:** Agriculture · **UN SDG target:** 2.c (also supports 2.3)

**Status: static frontend mockup for Round 1. Backend, database and AI will be built during the official build phase (Dec 11–20).**

Live demo: https://khet-theke-haat.vercel.app

## Problem
In Bangladesh, vegetable prices can rise steeply between the farm and the city market as produce passes through several middlemen: farmer → aratdar (commission agent) → wholesaler (paikar) → retailer/street vendor → consumer. Farmers often sell at a low farm-gate price while consumers pay several times more, and nobody along the chain can see where along the way the money is added. _(Markup figures quoted in our pitch will be cited from verified sources, e.g. the Department of Agricultural Marketing (DAM) and TCB.)_

## Solution
Khet Theke Haat shows the price of a vegetable at every step of the chain. Each person in the chain enters the price they bought or sold at. The app turns these reports into a **price journey** with the % increase on each step and the biggest jump highlighted, so farmers and consumers see exactly where the markup happens. Shoppers can **compare every market in their city**, ranked cheapest first, and see where to buy each item. A **fair-price board** shows the predicted fair retail range for every item and flags markets that charge above it, so government and market monitors can act. Farmers also get a short-term price forecast and the best time and market to sell; traders who report honest prices earn a "fair trader" badge.

Items covered in the mockup (15): vegetables (brinjal, potato, tomato, cauliflower, bottle gourd, pointed gourd), spices (onion, green chili, garlic, ginger), rice and lentils (coarse rice, red lentil) and fish, eggs and meat (rui fish, eggs, broiler chicken), across 10 markets: 4 in Dhaka (Karwan Bazar, Mohammadpur Krishi Market, Jatrabari, Hatirpool), 3 in Chattogram (Reazuddin, Chawkbazar, Kazir Dewri) and 3 in Rajshahi (Shaheb Bazar, Laxmipur, Binodpur).

## Screens (this mockup)
1. **Home:** tagline, item search, today's top 3 biggest markups, links for buyers, sellers and the fair-price board.
2. **Price Journey:** pick an item (by category) and market; step chain Farmer → Aratdar → Wholesaler → Retailer with % on each arrow, biggest jump in red, total farm-to-retail markup and the farmer's share of every ৳100.
3. **Enter Price:** role, crop, market, price per kg, date; a big microphone button that shows a *demo* filled form (no speech code); submit shows a toast, nothing is sent.
4. **Farmer Forecast (AI preview):** last 30 days + next 7 days chart and a "best time to sell" card (demo data).
5. **Fair Trader:** traders with a verified badge and trust score; one entry flagged as a suspicious price (demo).
6. **About:** problem, how it works in 5 steps, SDG badges, team placeholders.
7. **Compare (new):** pick a city and an item; every market in the city ranked cheapest first with retail price, farmer price, a price bar and fair-price status, a "Buy here" pick with the saving, the city's overall cheapest market, and a head-to-head item list for any two markets you choose.
8. **Fair-price board (AI preview):** for government and market monitors; each item's predicted fair retail range per city, every market's price marked above / within / below it, and a count of prices above the fair range.

Bangla is the default language, with an English toggle. Mobile-first layout with bottom navigation.

## Planned AI features (build phase, Dec 11–20)
- **Price anomaly detection:** flag fake or wrong price reports by comparing each report with others from the same market, crop and day.
- **Price forecasting:** short-term farm-level price forecast per crop and market, with a "best time and place to sell" suggestion.
- **Fair-price prediction:** a fair retail price range per item and city, estimated from wholesale prices and recent trends, used to flag overpricing.
- **Bangla voice input:** say "বেগুন, ৩০ টাকা কেজি" to fill the price form.

In this mockup these features are **only shown as UI with fixed demo results**, labelled "AI preview (demo data)".

## What this mockup is (and is not)
- Static frontend only: no backend, no database, no API calls, no AI/ML code, no login.
- All data comes from one local file: [`src/data/mock.json`](src/data/mock.json). Trader names are fictional.
- **Where the prices come from:** Karwan Bazar (Dhaka) retail prices are the midpoints of ranges in newspaper market reports from 3–4 Dec 2026; a few other markets have single reported items (coarse rice at Mohammadpur Krishi Market, brinjal in Rajshahi). All other retail prices are estimates scaled from Dhaka. Farmer, aratdar and wholesaler prices, fair-price ranges and forecasts are estimates, and the app labels them as such.
- No AI-generated images. Icons are from lucide-react; the logo and illustrations are hand-made SVG/CSS.
- The Bangla font (Hind Siliguri) is bundled with the app, so the page makes no requests to other servers.

## Data sources (retail prices)
- [Shodesh Bidesh, Karwan Bazar report, 4 Dec 2026](https://shodeshbidesh.com/2026/12/144619/)
- [Daily Amar Desh, Dhaka market report, 4 Dec 2026](https://dailyamardesh.com/business/market-analysis/amdcwpum0cykc)
- [bdnews24, rice prices, 13 Nov 2026](https://bangla.bdnews24.com/business/bhd5dtwsp0)

## Tools used
- React
- Vite
- Tailwind CSS
- Recharts (charts)
- lucide-react (icons)
- React Router (screen navigation)
- @fontsource/hind-siliguri (Hind Siliguri font, self-hosted)
- @fontsource-variable/anek-bangla (Anek Bangla display font, self-hosted)

## Run locally
Requires Node.js 22.22 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
```

Deploys to Vercel with no settings: Vercel detects Vite. `vercel.json` only makes deep links such as `/journey` work on refresh.

## Team
| Name | Role |
|------|------|
| Apurba | Idea |
| Fahim | Research |
| Srabon | Market Analysis |
| Jayanta | Technical Stuffs |

## License
[MIT](LICENSE)
