---
name: "Biju Meen — Coastal Crisp"
description: "Fresh Kerala harbour seafood vendor and customer storefront design system built for fast daily catch management, clear pricing, and effortless WhatsApp sharing."
---

## Overview

Biju Meen (Biju Chettante Fresh Fish) is a modern mobile-first seafood marketplace and vendor management system designed for coastal Kerala fish markets. It pairs the crisp clarity of a morning harbour ledger with tactile, appetizing food-commerce craft.

- **Brand Personality:** Trustworthy, fresh, direct, and grounded in coastal Kerala hospitality.
- **Target Audience:** Local fish vendors managing daily harbour stock and home cooks ordering chemical-free fresh fish on mobile.
- **Design Style:** Coastal Crisp Modern — light, airy sea-salt surfaces (`#F8FAF9`), deep lagoon teal (`#004341` / `#0A5C5A`) for primary actions, and warm coral (`#AD3319`) for scarcity and urgent highlights.

## Colors

The palette is anchored by **Deep Lagoon Teal** (`#004341`) for primary actions and trust signals, paired with **Coral Flame** (`#AD3319`) for low-stock alerts and featured highlights. Semantic status tokens (`success`, `warning`, `error`) are reserved strictly for stock availability, freshness verification, and destructive states.

```yaml
colors:
  success: "#146C43"
  on-success: "#FFFFFF"
  success-container: "#D1F2E1"
  on-success-container: "#0A3D24"
  warning: "#9A4D00"
  on-warning: "#FFFFFF"
  warning-container: "#FFE8CC"
  on-warning-container: "#5C2D00"
  light:
    primary: "#004341"
    on-primary: "#FFFFFF"
    primary-container: "#0A5C5A"
    on-primary-container: "#FFFFFF"
    secondary: "#AD3319"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFEDE9"
    on-secondary-container: "#630E00"
    tertiary: "#5D2F14"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEDE6"
    on-tertiary-container: "#341100"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F8FAF9"
    on-background: "#191C1C"
    surface: "#F8FAF9"
    surface-dim: "#D8DAD9"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F4F3"
    surface-container: "#ECEEED"
    surface-container-high: "#E6E9E8"
    surface-container-highest: "#E1E3E2"
    on-surface: "#191C1C"
    surface-variant: "#DAE5E3"
    on-surface-variant: "#3F4948"
    outline: "#6F7978"
    outline-variant: "#BEC9C7"
    inverse-surface: "#2E3131"
    inverse-on-surface: "#EFF1F0"
    inverse-primary: "#8ED3CF"
  dark:
    primary: "#8ED3CF"
    on-primary: "#003736"
    primary-container: "#0A5C5A"
    on-primary-container: "#FFFFFF"
    secondary: "#FFB4A4"
    on-secondary: "#630E00"
    secondary-container: "#8B1A02"
    on-secondary-container: "#FFDAD3"
    tertiary: "#FEB691"
    on-tertiary: "#50240A"
    tertiary-container: "#794528"
    on-tertiary-container: "#FFDBCA"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111414"
    on-background: "#E1E3E2"
    surface: "#111414"
    surface-dim: "#111414"
    surface-bright: "#363A39"
    surface-container-lowest: "#0B0F0F"
    surface-container-low: "#191C1C"
    surface-container: "#1D2020"
    surface-container-high: "#272B2A"
    surface-container-highest: "#323535"
    on-surface: "#E1E3E2"
    surface-variant: "#3F4948"
    on-surface-variant: "#BEC9C7"
    outline: "#899392"
    outline-variant: "#3F4948"
    inverse-surface: "#E1E3E2"
    inverse-on-surface: "#2E3131"
    inverse-primary: "#1F6866"
```

## Typography

**Manrope** drives headlines and section titles with geometric clarity, **Instrument Sans** handles UI labels and Malayalam-paired descriptions with high legibility, and **Source Code Pro** renders tabular prices, weights, and stock counts.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 36px
    fontWeight: 800
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Manrope"
    fontSize: 17px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Manrope"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first `390px` fluid single-column layout with `12px` outer page margins (`Compact Vendor Pro` density) and `8px`–`12px` gaps between list rows. Every interactive control maintains at least a `44px` touch target, and bottom-docked action bars sit cleanly above the bottom navigation bar with matching scroll-bottom clearance so no card is ever obscured.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 12px
```

## Elevation & Depth

Tonal surface layering (`surface` -> `surface-container-lowest` `#FFFFFF` cards) paired with crisp `1px` `outline-variant` hairline borders conveys clean separation without heavy drop shadows. Sticky headers and bottom navigation bars use subtle `1px` top/bottom dividers and solid surface backgrounds for zero visual clutter.

## Shapes

Organic Coastal geometry balances approachable `20px` outer cards and `14px` action buttons with `9999px` pill filter chips and `12px` inner fish thumbnails.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 14px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, tactile, and purposeful. State toggles (availability pills, price switches, bulk selection) respond within `120ms`, while list filters and card entrances use a smooth `220ms` decelerating curve. All animations strictly animate `transform` and `opacity` and honour `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, practical, and market-authentic. Clear English UI labels paired with authentic Malayalam fish names (`കണ്ണൻ അയല · Kannan Ayala`) so both vendors and customers scan effortlessly.
- **Capitalisation:** Sentence case for headings, descriptions, and action labels (`Share Today's List`, `Add New Catch`).
- **Button and action labels:** Action-verb phrases (`Mark Available`, `Share on WhatsApp`, `Save Catch`).
- **Numbers, dates, and units:** Tabular numerals for prices (`₹380/kg`), stock counts (`12/38`), and timestamps (`8:50 AM`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
