---
name: Field to Market (ক্ষেত থেকে হাট)
description: Bangla-first price-transparency tool that shows every hand's markup between farm and plate.
colors:
  tarp: "#1f5fa8"
  tarp-deep: "#174b87"
  tarp-bright: "#2a6dba"
  tarp-mist: "#cfe0f5"
  tarp-wash: "#e8f0fa"
  tarp-night: "#0e2f57"
  concrete-ground: "#eef0ec"
  sheet: "#ffffff"
  ink: "#1c1c1a"
  muted: "#50564f"
  hairline: "#d3d7d0"
  bamboo: "#c9a35b"
  bamboo-wash: "#f3ead6"
  crate-orange: "#f07b1d"
  role-farmer: "#2e7d4f"
  role-aratdar: "#8a6420"
  role-wholesaler: "#3b4a9c"
  role-retailer: "#b3541e"
  role-consumer: "#5b5f66"
  jump-red: "#c8321f"
  jump-wash: "#fbe9e6"
  fair-green: "#2e7d4f"
  fair-wash: "#e6f2ea"
  ai-ochre: "#7a5a00"
  ai-wash: "#fdf3d2"
typography:
  display:
    fontFamily: "Anek Bangla Variable, Hind Siliguri, sans-serif"
    fontSize: "44px"
    fontWeight: 800
    lineHeight: 1.15
  headline:
    fontFamily: "Anek Bangla Variable, Hind Siliguri, sans-serif"
    fontSize: "32px"
    fontWeight: 800
    lineHeight: 1.2
  price:
    fontFamily: "Anek Bangla Variable, Hind Siliguri, sans-serif"
    fontSize: "34px"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "tnum"
  body:
    fontFamily: "Hind Siliguri, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Hind Siliguri, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  crate: "3px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
spacing:
  gutter: "16px"
  section: "24px"
  page-desktop: "40px"
components:
  button-primary:
    backgroundColor: "{colors.tarp}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.md}"
    height: "56px"
  button-primary-hover:
    backgroundColor: "{colors.tarp-deep}"
  button-mic:
    backgroundColor: "{colors.crate-orange}"
    textColor: "{colors.sheet}"
    size: "96px"
  chip-crop:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "64px"
  chip-crop-selected:
    backgroundColor: "{colors.tarp}"
    textColor: "{colors.sheet}"
  input-field:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "48px"
  card-sheet:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.lg}"
    padding: "16px 24px"
  badge-ai:
    backgroundColor: "{colors.ai-wash}"
    textColor: "{colors.ai-ochre}"
    rounded: "{rounded.sm}"
    padding: "4px 10px"
---

# Design System: Field to Market (ক্ষেত থেকে হাট)

## Overview

**Creative North Star: "The Haat Tarpaulin Stall"**

The app is a vegetable stall at a Bangladeshi haat. A blue tarpaulin canopy shelters the controls, white sheets on concrete hold the facts, and prices are stacked like crates. Each hand in the chain adds crates in its own colour, so the markup is something you see, not something you calculate.

It is an Operate surface for farmers and shoppers, often on a cheap phone outdoors. Big taps, Bangla first, one bold plate per screen and flat colour do the work. There are no gradients, no glass and no decorative imagery: the crate yard is the picture.

**Key Characteristics:**
- Blue tarp canopy as the shell (header, bottom nav, desktop rail, control band).
- Concrete ground (#eef0ec) with white sheets for content.
- Prices in a condensed, extra-bold Bangla display face with tabular numerals.
- One flat colour per role, used the same way on every screen.
- Red means one thing only: the biggest jump or a flagged price.

## Colors

A saturated tarp blue over neutral concrete, with five earthy role colours carrying the data.

### Primary
- **Tarp Blue** (#1f5fa8): the canopy. Header, bottom nav, desktop rail, the Journey control band, primary buttons, the selected crop.
- **Tarp Deep** (#174b87): hover/pressed tarp, active nav tile on phone, totals shown in ink on white.
- **Tarp Mist / Wash** (#cfe0f5 / #e8f0fa): secondary text on tarp; the total-markup slab on Journey; row hover.

### Secondary
- **Bamboo** (#c9a35b): the ground line the crates stand on, the chart's x-axis. **Bamboo Wash** (#f3ead6) for status and empty notes.
- **Crate Orange** (#f07b1d): the mic button, the active-tab strip, forecast line and "why" markers. Never used as text on white.

### Roles
- **Farmer** (#2e7d4f), **Aratdar** (#8a6420), **Wholesaler** (#3b4a9c), **Retailer** (#b3541e), **Consumer** (#5b5f66). Used for crates, role tiles and step numbers.

### State
- **Jump Red** (#c8321f) with wash (#fbe9e6): the biggest markup and the flagged trader.
- **Fair Green** (#2e7d4f) with wash (#e6f2ea): verified, high trust.
- **AI Ochre** (#7a5a00) with wash (#fdf3d2): the "AI preview (demo data)" badge only.

### Neutral
- **Concrete Ground** (#eef0ec): page background. **Sheet** (#ffffff): cards, fields. **Ink** (#1c1c1a): text. **Muted** (#50564f): secondary text. **Hairline** (#d3d7d0): dividers and field rings.

### Named Rules
**The One Red Rule.** Red marks only the hand that added the most, or a flagged price. Totals and rankings are tarp-deep, never red.

**The Same Hand, Same Colour Rule.** A role's colour is identical in the crate yard, the step list, the price form and the trader list.

**The One Plate Rule.** Each screen has one reversed tarp plate. When the tarp holds the controls (Journey), the total slab drops to tarp-wash.

## Typography

**Display Font:** Anek Bangla Variable (font-stretch 82%), falls back to Hind Siliguri.
**Body Font:** Hind Siliguri 400–700.

**Character:** a narrow, heavy market-sign face for prices and headings, over a plain, very readable Bangla text face.

### Hierarchy
- **Display** (800, 28px phone / 44px desktop, 1.15): the Home tagline.
- **Headline** (800, 26–38px, 1.2): page titles and section heads.
- **Price** (800, 22–52px, 1, tabular): every taka amount and percentage.
- **Body** (400–600, 15–16px, 1.5, max 60ch): explanations.
- **Label** (600–700, 13–14px): legends, nav labels (13px bold minimum), meta rows.

### Named Rules
**The Price Is Display Rule.** Every number a user compares is set in the display face at 22px or larger, with tabular numerals and Bangla digits in Bangla mode.

## Layout

- **Phone first.** Single column, 16px gutters, sticky tarp header with a scalloped valance edge, fixed six-tab tarp bottom nav (64px tall). Content pads 112px at the bottom so nothing hides under it.
- **Desktop (≥1024px).** A fixed 248px tarp rail on the left holds the logo, language toggle, nav and demo note. Content max width is 1024px with 40px padding.
- **Pages split at lg** into two columns (sheet + list, chart + plate, mic + form).
- **First viewport.** At 390×844, Home shows both doors ("I buy" / "I sell") and Journey shows the whole crate yard with role names above the nav.

## Elevation & Depth

Almost flat. Sheets carry a hairline shadow (`0 1px 3px rgba(20,30,20,0.08)`). Only the Home preview card (`0 10px 30px -12px rgba(0,0,0,0.45)`), the mic button and the toast lift, because they float over the tarp.

**The Flat Crate Rule.** Crates are flat fills with drawn seams. No bevels, gradients or fake wood.

## Shapes

Gently rounded: 8px for controls, 12px for sheets, 16px for the Home hero. Crates are almost square (3px top corners). The header ends in a scalloped valance, the one ornamental edge.

## Components

### Buttons
- **Primary:** tarp fill, white bold text, 56px tall, 8px radius; hover to tarp-deep; scale(0.98) on press.
- **Mic:** 96px crate-orange circle with an expanding ring while "listening".
- **Doors:** white sheet links, 88px tall, role-colour icon tile, arrow nudges 2px on hover.

### Chips (crop picker)
- Five-column segmented control of authored SVG crop icons, 64px tall.
- On white: unselected sheet with hairline ring; selected tarp fill.
- On tarp (`tone="tarp"`): unselected tarp-deep; selected white sheet.

### Cards / Containers
White sheet on concrete, 12px radius, 16–24px padding, hairline lists inside (`divide-hair`).

### Inputs / Fields
48px tall, white, hairline ring, 2px tarp ring on focus (crate ring when on tarp). Error: 2px jump-red ring plus a message under the field.

### Navigation
Phone: tarp bottom bar, 13px bold labels, active tab = tarp-deep tile, white text and an orange top strip. Desktop: list in the tarp rail, active = white pill with tarp-deep text.

### Crate Yard (signature)
The price as a pile of crates: four columns (farmer → retailer) on a 3px bamboo ground line. Each column stacks what the hand bought plus its own addition in its role colour; the biggest addition is red. One crate = the smallest of ৳5, 10, 20, 25 or 50 that keeps the pile at 12 crates or fewer, so fish and rice piles stay readable. Crate height is 12px on phones, 18px from 640px up (13px compact). Crates drop in from 28px above, ground first, 420ms `cubic-bezier(0.16,1,0.3,1)`, staggered 150ms per column; off under reduced motion.

## Do's and Don'ts

### Do:
- **Do** keep the controls under the tarp and the facts on white sheets.
- **Do** show any comparison of prices as crates or as display-face numbers, never as prose alone.
- **Do** label every AI feature with the ochre "AI preview (demo data)" badge.
- **Do** keep tap targets 48px or taller and nav labels 13px bold or larger.

### Don't:
- **Don't** use red (#c8321f) for anything but the biggest jump or a flagged price.
- **Don't** use AI-generated images, photos of produce or emoji; crops are authored SVG icons.
- **Don't** add gradients, glassmorphism or purple.
- **Don't** put crate orange text on white; it fails contrast.
