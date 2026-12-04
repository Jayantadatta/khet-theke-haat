# Product


## Platform

web

## Users
Two equal primary audiences, served from one app with two entry points:
- **Sellers in the chain**, above all small vegetable farmers (often low-literacy, on low-cost Android phones), but also aratdars (commission agents), wholesalers (paikar) and retailers/street vendors. Their job: report the price they traded at and see what a fair price is.
- **City consumers** (e.g. shoppers in Dhaka). Their job: check whether the bazar price they pay is fair and see who along the chain takes the markup.

## Product Purpose
Field to Market (FTM), Bangla name ক্ষেত থেকে হাট (Khet Theke Haat, "from field to market"), makes the price of a vegetable visible at every hand-off from farm to plate, so farmers and consumers can see where the markup happens. Success: a user picks a crop and market and understands in seconds how much each step adds and how much of their taka reaches the farmer.

## Positioning
FTM shows the price at **each step** of the chain (farmer → aratdar → wholesaler → retailer → consumer), reported by the people in that chain, so the biggest jump is visible. A government price board lists only end prices per market; it cannot show who added what.

## Operating Context
- Bangladesh vegetable chain: crops such as বেগুন (brinjal), পেঁয়াজ (onion), কাঁচামরিচ (green chili), আলু (potato), টমেটো (tomato); markets such as Kawran Bazar (Dhaka), Reazuddin Bazar (Chattogram), Shaheb Bazar (Rajshahi).
- Used on phones, often outdoors in bright light at a haat or bazar.
- Category: Agriculture. UN SDG target 2.c (also 2.3). Built for the Aethermind 2026 hackathon; Round 1 is a static mockup.

## Capabilities and Constraints
- Round 1 mockup: static frontend only (Vite + React + Tailwind + react-router + Recharts + lucide-react). No backend, database, API calls, auth or AI/ML code.
- All data comes from `src/data/mock.json`. AI features (price forecast, fake-price detection, Bangla voice input) appear only as UI with fixed demo results, labelled "AI preview (demo data)" / "AI প্রিভিউ (ডেমো ডেটা)".
- No AI-generated images. Icons (lucide-react) and hand-made CSS/SVG only.
- Functions to keep: crop search; price journey per crop and market with % per step, biggest jump highlighted, total markup; price entry form with role, crop, market, price/kg, date, a mock voice button and a success toast; farmer forecast chart with a best-time-to-sell card; fair-trader list with trust score, verified badge and one flagged suspicious price; about page with problem, how it works, SDG and team placeholders. Screen structure may change.
- Deploys to Vercel; deep links rely on `vercel.json` rewrites.

## Brand Commitments
- Names: "Field to Market (FTM)" and "ক্ষেত থেকে হাট" / "Khet Theke Haat".
- Tagline: "খামার থেকে প্লেট, প্রতিটি টাকা দৃশ্যমান" / "Farm to plate, every taka visible".
- Bangla is the default language with an English toggle.

## Evidence on Hand
- Demo prices, forecasts and traders in `src/data/mock.json`: realistic but **not real data**; trader names are fictional.
- No sourced statistics yet. The "100–300% farm-to-city markup" claim must not appear in the product until a real source (e.g. DAM, TCB) is cited.
- No photographs, testimonials, partners or users exist. Do not fabricate them.

## Product Principles
1. The markup at each step is the hero; every screen should make "who added how much" readable at a glance.
2. Serve the seller and the buyer equally; neither is a secondary audience.
3. Readable without reading: icons, crop emoji, colour and numbers carry meaning alongside Bangla text.
4. Honest about demo status: every AI result and number is visibly marked as demo.

## Accessibility & Inclusion
- Low-literacy users: icon next to every label, plain Bangla, large numbers.
- Large touch targets (at least 44px), high contrast for outdoor use, works at 320px wide.
- Respect reduced-motion settings.
