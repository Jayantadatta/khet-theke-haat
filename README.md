# Field to Market (FTM) — ক্ষেত থেকে হাট

**Category:** Agriculture · **UN SDG target:** 2.c (also supports 2.3)

**Status: static frontend mockup for Round 1. Backend, database and AI will be built during the official build phase (Dec 11–20).**

> **All data in this app is demo data.** Every "smart" feature (Bazar Bot, forecasts, fair prices, heatmap, reports, reminders) is UI driven by local JSON files in `src/data/` and is labelled **"AI প্রিভিউ (ডেমো ডেটা)" / "AI preview (demo data)"**. There is no backend, no database, no real AI, no real login, payment, voice recording, GPS, notifications or weather API.

Live demo: https://khet-theke-haat.vercel.app

## Problem
In Bangladesh, vegetable prices can rise steeply between the farm and the city market as produce passes through several middlemen: farmer → aratdar (commission agent) → wholesaler (paikar) → retailer/street vendor → consumer. Farmers often sell at a low farm-gate price while consumers pay several times more, and nobody along the chain can see where along the way the money is added. A Centre for Policy Dialogue (CPD) study found farm-to-retail markups of 116% for green chilli, 87% for onion and 72% for brinjal ([The Business Standard](https://www.tbsnews.net/bangladesh/middlemen-push-green-chilli-prices-116-onion-prices-87-cpd-1453926)), and The Financial Express reported 80–450% price gaps between fields and Dhaka kitchen markets ([17 Dec 2023](https://thefinancialexpress.com.bd/economy/huge-farm-to-city-price-gap-keeps-veggie-costs-high)).

## Solution
Khet Theke Haat shows the price of a vegetable at every step of the chain. Each person in the chain enters the price they bought or sold at. The app turns these reports into a **price journey** with the % increase on each step and the biggest jump highlighted, so farmers and consumers see exactly where the markup happens. Shoppers can **compare every market in their city**, ranked cheapest first, and see where to buy each item. A **fair-price board** shows the predicted fair retail range for every item and flags markets that charge above it, so government and market monitors can act. Farmers also get a short-term price forecast and the best time and market to sell; traders who report honest prices earn a "fair trader" badge.

Items covered in the mockup (15): vegetables (brinjal, potato, tomato, cauliflower, bottle gourd, pointed gourd), spices (onion, green chili, garlic, ginger), rice and lentils (coarse rice, red lentil) and fish, eggs and meat (rui fish, eggs, broiler chicken), across 10 markets: 4 in Dhaka (Karwan Bazar, Mohammadpur Krishi Market, Jatrabari, Hatirpool), 3 in Chattogram (Reazuddin, Chawkbazar, Kazir Dewri) and 3 in Rajshahi (Shaheb Bazar, Laxmipur, Binodpur).

## Business model
Freemium. **Basic (free):** price journey, compare, fair-price board summary and 2 AI reports a week. **Premium Personal (proposed ৳49/month):** unlimited Bazar Bot analysis and reports, full 7-day forecast, reminders, PDF reports. **Business, for wholesalers and aratdars (proposed ৳199/month):** calculator pro, demand-supply map details, bulk price alerts. **B2B (contact us):** supermarkets, government market monitors, NGOs and researchers get the full fair-price board, data export and a future API. **Ads:** free users see clearly labelled sponsored banners on Home and Compare (the demo shows a sample banner for R&R Perfumes); Premium removes ads. Prices are proposals; the payment button is a demo. Tapping the demo ad only shows a note; it does not leave the app or track anyone.

## Screens (this mockup)
1. **Home:** tagline, item search, today's top 3 biggest markups, links for buyers, sellers and the fair-price board.
2. **Price Journey:** pick an item (by category) and market; step chain Farmer → Aratdar → Wholesaler → Retailer with % on each arrow, biggest jump in red, total farm-to-retail markup and the farmer's share of every ৳100.
3. **Enter Price:** a 3-step wizard: "I bought" / "I sold", item and market (pre-selected from the profile), then price and date; the role comes from the profile. A big microphone button fills all three steps with a *demo* answer (no speech code). Submitting shows a summary card; nothing is sent.
4. **Farmer Forecast (AI preview):** last 30 days + next 7 days chart, a "best time to sell" card, a "why prices may move" panel (weather, season, supply chain, possible hoarding), a 7-day demo weather strip and this week's signals for every item (3 days free, 7 days Premium). Wording is always "likely" with a confidence %.
5. **Fair Trader:** traders with a verified badge, trust score, 6-week price history against the market average, an AI flag on one suspicious price, a "Report" button (demo toast), and a list of recent price reports (who, bought or sold, price, place, time).
6. **About:** the problem with cited sources, how it works in 8 steps, SDG badges and the team.
7. **Compare (new):** pick a city and an item; every market in the city ranked cheapest first with retail price, farmer price, a price bar and fair-price status, a "Buy here" pick with the saving, the city's overall cheapest market, and a head-to-head item list for any two markets you choose.
8. **Fair-price board (AI preview):** for government and market monitors; each item's predicted fair retail range per city, every market's price marked above / within / below it, and a count of prices above the fair range. The detailed view beyond vegetables and the CSV export are Premium / B2B.
9. **Bazar Bot (AI preview, new):** opens with a welcome screen (what the bot can do as 6 use-case cards, who it helps, how to ask). Typed questions are matched by keyword rules in `src/data/botBrain.js` (no AI model) to an intent (cheapest market, forecast, where to sell, fair price, farmer share, today’s prices, spending) plus the item, city or market named; the answer is built from the demo data, in the language the question was asked in. Also suggested follow-ups, a big microphone (demo: a "listening" animation, then a pre-written Bangla question) and a "Listen" speaker on every reply (animation only). Bot language: Bangla or English (starts in the site language). Its main answer ranks markets by **price + distance + travel cost** for your area and quantity. Includes "My shopping habits" reminders and the free-report counter; after 2 deep analyses a week the answer is blurred with an upgrade button.
10. **Calculator (new):** Buyer tab: item, quantity and area give the total cost at each market (price × quantity + travel), the cheapest one and the saving. Seller tab: item, quantity, buying price, transport and labour give total cost, break-even price, profit at today's wholesale price in each market, the best market, and a fair-price check.
11. **Price Journey sources (new):** 3–4 source districts per item with farmer price, distance and resulting retail price; picking one redraws the chain, plus a bar chart of farmer prices by district.
12. **Demand-supply map (AI preview, new):** a Bangladesh district tile map (CSS grid, no map API) for supply, demand or the gap; green = surplus, red = shortage. District details and suggestions are Premium.
13. **Login (demo, new):** role + mobile number + OTP that fills in by itself (123456). NID is used only for verification (not as a password); sellers need it for the Fair Trader badge, buyers can skip. A header menu switches the demo role.
14. **My dashboard (new):** changes by role. Buyer: monthly spending chart, money saved, shopping habits, saved markets. Farmer: reported prices, my average vs market, likely prices for my crops, best market to sell. Aratdar / wholesaler / retailer: trust score, my prices vs market average, report count, flags, calculator shortcut. Every role: free reports left, plan and notifications.
15. **Item reports (AI preview, new):** one report per item: cheapest and dearest market today, best source district, 7-day outlook, best day to buy, best market and day to sell, demand-supply status. 2 a week on Basic (shared with the bot); PDF is Premium (demo).
16. **Premium (new):** the four plans above with "Pay with bKash (demo)" buttons that only show a success toast.

A floating Bazar Bot button and a Calculator button appear on every page except the bot itself, and the header has a notification bell (demo reminders) and a demo role switcher.

Menu order: Home, Bazar Bot, Price Journey, Compare, Calculator, Enter Price, Forecast, Demand-supply map, Fair-price board, Fair Traders, Reports, Premium, My dashboard, About. The phone bottom bar shows Home, Bazar Bot, Compare, Enter Price and More.

Bangla is the default language, with an English toggle. Mobile-first layout with bottom navigation.

## Planned AI features (build phase, Dec 11–20)
- **Price anomaly detection:** flag fake or wrong price reports by comparing each report with others from the same market, crop and day.
- **Price forecasting:** short-term farm-level price forecast per crop and market, with a "best time and place to sell" suggestion.
- **Fair-price prediction:** a fair retail price range per item and city, estimated from wholesale prices and recent trends, used to flag overpricing.
- **Bangla voice input:** say "বেগুন, ৩০ টাকা কেজি" to fill the price form.

In this mockup these features are **only shown as UI with fixed demo results**, labelled "AI preview (demo data)".

## What this mockup is (and is not)
- Static frontend only: no backend, no database, no API calls, no AI/ML code, no login.
- All data comes from local files in [`src/data/`](src/data/): `mock.json` (items, markets, prices, forecasts, traders), `sources.json` (source districts), `distances.json` (user areas to markets), `botDemo.json` (scripted bot answers), `purchases.json` (demo shopping history), `users.json` (one demo user per role), `heatmap.json`, `weather.json`, `forecastExtra.json` and `plans.json`. Trader and user names, phone numbers and NIDs (`0000-DEMO-xxxx`) are fake.
- Free-report counter, login, role and plan live only in React state and reset on reload. A small "Reset demo" link on the Bazar Bot page clears them for presentations.
- **Where the prices come from:** Karwan Bazar (Dhaka) retail prices are the midpoints of ranges in newspaper market reports from 3–4 Dec 2026; a few other markets have single reported items (coarse rice at Mohammadpur Krishi Market, brinjal in Rajshahi). All other retail prices are estimates scaled from Dhaka. Farmer, aratdar and wholesaler prices are estimates calibrated to the CPD farm-to-retail markups (chilli 116%, onion 87%, lentil 78%, brinjal 72%, potato 50%, egg 25%, chicken 22%, rui 10%). Fair-price ranges, forecasts, distances, weather and supply-demand levels are estimates, and the app labels them as such.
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
