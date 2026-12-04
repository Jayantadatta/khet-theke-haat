# Field to Market (FTM) — ক্ষেত থেকে হাট (Khet Theke Haat, "from field to market")

> খামার থেকে প্লেট, প্রতিটি টাকা দৃশ্যমান — *Farm to plate, every taka visible.*

**Category:** Agriculture · **UN SDG target:** 2.c (also supports 2.3)

**Status: static frontend mockup for Round 1. Backend, database and AI will be built during the official build phase (Dec 11–20).**

Live demo: https://khet-theke-haat.vercel.app

## Problem
In Bangladesh, vegetable prices can rise steeply between the farm and the city market as produce passes through several middlemen: farmer → aratdar (commission agent) → wholesaler (paikar) → retailer/street vendor → consumer. Farmers often sell at a low farm-gate price while consumers pay several times more, and nobody along the chain can see where along the way the money is added. _(Markup figures quoted in our pitch will be cited from verified sources, e.g. the Department of Agricultural Marketing (DAM) and TCB.)_

## Solution
Khet Theke Haat shows the price of a vegetable at every step of the chain. Each person in the chain enters the price they bought or sold at. The app turns these reports into a **price journey** with the % increase on each step and the biggest jump highlighted, so farmers and consumers see exactly where the markup happens. Farmers also get a short-term price forecast and the best time and market to sell; traders who report honest prices earn a "fair trader" badge.

## Screens (this mockup)
1. **Home:** tagline, crop search, today's top 3 biggest markups.
2. **Price Journey:** pick a crop and market; step chain Farmer → Aratdar → Wholesaler → Retailer with % on each arrow, biggest jump in red, total farm-to-retail markup and the farmer's share of every ৳100.
3. **Enter Price:** role, crop, market, price per kg, date; a big microphone button that shows a *demo* filled form (no speech code); submit shows a toast, nothing is sent.
4. **Farmer Forecast (AI preview):** last 30 days + next 7 days chart and a "best time to sell" card (demo data).
5. **Fair Trader:** traders with a verified badge and trust score; one entry flagged as a suspicious price (demo).
6. **About:** problem, how it works in 5 steps, SDG badges, team placeholders.

Bangla is the default language, with an English toggle. Mobile-first layout with bottom navigation.

## Planned AI features (build phase, Dec 11–20)
- **Price anomaly detection:** flag fake or wrong price reports by comparing each report with others from the same market, crop and day.
- **Price forecasting:** short-term farm-level price forecast per crop and market, with a "best time and place to sell" suggestion.
- **Bangla voice input:** say "বেগুন, ৩০ টাকা কেজি" to fill the price form.

In this mockup these features are **only shown as UI with fixed demo results**, labelled "AI preview (demo data)".

## What this mockup is (and is not)
- Static frontend only: no backend, no database, no API calls, no AI/ML code, no login.
- All data comes from one local file: [`src/data/mock.json`](src/data/mock.json). The crops, markets and prices are realistic Bangladeshi examples but **are demo values, not real market data**. Trader names are fictional.
- No AI-generated images. Icons are from lucide-react; the logo and illustrations are hand-made SVG/CSS.
- The Bangla font (Hind Siliguri) is bundled with the app, so the page makes no requests to other servers.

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
| _Member 1_ | _role_ |
| _Member 2_ | _role_ |
| _Member 3_ | _role_ |
| _Member 4_ | _role_ |

## License
[MIT](LICENSE)
