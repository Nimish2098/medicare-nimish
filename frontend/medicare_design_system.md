---
name: "MediCare Tactical Editorial"
description: "An editorial, high-contrast clinical and biotech design system for MediCare inspired by Arsenals, pairing deep tactical cobalt with crisp alabaster surfaces, Playfair Display serif, Inter, and JetBrains Mono."
---

## Overview

MediCare is a role-based healthcare and clinic management platform that adapts an editorial, high-contrast biotech aesthetic into a trustworthy clinical workspace. Deep tactical cobalt (`#0B3B60` and `#125082`) anchors the public landing showcase, authentication split-screen, and persistent dashboard sidebars, while crisp alabaster (`#F5F3EE`) and pure white surfaces keep dense appointment tables and slot pickers effortless to scan.

The typography pairs **Playfair Display** for authoritative, publication-grade display statements and section headers with **Inter** for clean UI controls and **JetBrains Mono** for slot times, patient IDs, and clinical status badges.

## Colors

- **Primary & Cobalt Canvas:** Deep tactical cobalt (`#0B3B60` primary, `#125082` mid-cobalt) paired with warm cream (`#FAF8F2`) for hero display typography and sidebar navigation.
- **Alabaster Surfaces:** Warm off-white (`#F5F3EE`) page canvas and crisp white (`#FFFFFF`) elevated cards with sharp `1px` slate borders (`#CBD5E1`).
- **Semantic Status:** Sharp emerald (`success`) for `AVAILABLE` / `COMPLETED`, amber (`warning`) for `BOOKED`, and crimson (`danger`) for `CANCELLED` / `NO_SHOW`.

```yaml
colors:
  cobalt: "#0B3B60"
  cobalt-mid: "#125082"
  cream: "#FAF8F2"
  alabaster: "#F5F3EE"
  light:
    primary: "#0B3B60"
    on-primary: "#FAF8F2"
    primary-container: "#125082"
    on-primary-container: "#FAF8F2"
    secondary: "#125082"
    on-secondary: "#FFFFFF"
    secondary-container: "#E9F1FF"
    on-secondary-container: "#0B3B60"
    tertiary: "#572F00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDCC0"
    on-tertiary-container: "#2D1600"
    error: "#B91A24"
    on-error: "#FFFFFF"
    error-container: "#FFEDEB"
    on-error-container: "#410004"
    background: "#F5F3EE"
    on-background: "#1B1C19"
    surface: "#F5F3EE"
    surface-dim: "#DCDAD5"
    surface-bright: "#FAF8F2"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FAF8F2"
    surface-container: "#F0EEE9"
    surface-container-high: "#EAE8E3"
    surface-container-highest: "#E4E2DD"
    on-surface: "#1B1C19"
    surface-variant: "#DEE3EB"
    on-surface-variant: "#42474E"
    outline: "#64748B"
    outline-variant: "#CBD5E1"
    inverse-surface: "#0B3B60"
    inverse-on-surface: "#FAF8F2"
    inverse-primary: "#A3CAF6"
    shadow: "#000000"
    scrim: "#000000"
    success: "#006C49"
    on-success: "#FFFFFF"
    success-container: "#BEFFDC"
    on-success-container: "#002113"
    warning: "#855300"
    on-warning: "#FFFFFF"
    warning-container: "#FFEEDE"
    on-warning-container: "#2A1700"
    danger: "#B91A24"
    on-danger: "#FFFFFF"
    danger-container: "#FFEDEB"
    on-danger-container: "#410004"
```

## Typography

MediCare pairs **Playfair Display** for hero statements, section headers, and key clinical metrics with **Inter** for UI labels and body copy, and **JetBrains Mono** for appointment slot times (`09:00 - 09:30`), patient IDs, and status badges with `tabular-nums`.

```yaml
typography:
  display-xl:
    fontFamily: "Playfair Display"
    fontSize: 64px
    fontWeight: 700
    lineHeight: 68px
    letterSpacing: -1.5px
  display-xl-mobile:
    fontFamily: "Playfair Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair Display"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Playfair Display"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop dashboards use a deep cobalt collapsible sidebar (`240px` expanded, `80px` collapsed) paired with a `64px` top header bar and an alabaster content workspace capped at `1280px` max-width. The public landing page uses full-bleed cobalt editorial sections with subtle blueprint grid lines.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Surfaces rely on sharp `1px` borders (`outline-variant` `#CBD5E1`) and crisp rectangular geometry with subtle hover elevation rather than soft drop shadows.

## Shapes

Corners are crisp and architectural: `2px` (`sm`) for badges and micro-tags, `4px` (`DEFAULT` and `md`) for buttons, inputs, cards, and tables, `6px` (`lg`) for modals, and `full` (`9999px`) reserved for circular avatars and status dots.

```yaml
rounded:
  sm: 2px
  DEFAULT: 4px
  md: 4px
  lg: 6px
  xl: 8px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp (`120ms` ease-out) for button states, card hover borders, and sidebar toggles, and `220ms` for modals and scroll-linked narrative reveals.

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

- **Tone of voice:** Editorial, authoritative, and clinically clear.
- **Capitalisation:** All-caps serif statements for hero headlines (*"HEALTHCARE IS BUILT"*); sentence case for form labels and UI copy; uppercase monospace tokens for status badges (`AVAILABLE`, `BOOKED`, `COMPLETED`, `NO_SHOW`).
- **Numbers, dates, and units:** `tabular-nums` in JetBrains Mono for all slot ranges (`09:00 - 09:30`), patient IDs, and fees.

## Components

- `components/button.html` — `button-primary`, `button-primary-disabled`, `button-secondary`, `button-destructive`, `button-icon`, `button-with-icon`
- `components/card.html` — `card-elevated`, `card-action`, `card-interactive`
- `components/input-field.html` — `input-field-text`, `input-field-icon`
- `components/badge.html` — `badge-success`, `badge-warning`, `badge-error`, `badge-numeric`
- `components/table.html` — `table-standard`
- `components/modal.html` — `modal-standard`
