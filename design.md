---
name: Translucent Glassmorphism iOS Expense Tracker
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#464554'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#767586'
  outline-variant: '#c7c4d7'
  surface-tint: '#494bd6'
  primary: '#4648d4'
  on-primary: '#ffffff'
  primary-container: '#6063ee'
  on-primary-container: '#fffbff'
  inverse-primary: '#c0c1ff'
  secondary: '#00687a'
  on-secondary: '#ffffff'
  secondary-container: '#57dffe'
  on-secondary-container: '#006172'
  tertiary: '#006c49'
  on-tertiary: '#ffffff'
  tertiary-container: '#00885d'
  on-tertiary-container: '#000703'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e1e0ff'
  primary-fixed-dim: '#c0c1ff'
  on-primary-fixed: '#07006c'
  on-primary-fixed-variant: '#2f2ebe'
  secondary-fixed: '#acedff'
  secondary-fixed-dim: '#4cd7f6'
  on-secondary-fixed: '#001f26'
  on-secondary-fixed-variant: '#004e5c'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#faf8ff'
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.03em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 38px
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 34px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: -0.005em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0.005em
  label-lg:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: -0.01em
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.04em
  mono-currency:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 30px
    letterSpacing: -0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  space-xxs: 0.25rem
  space-xs: 0.5rem
  space-sm: 0.75rem
  space-md: 1rem
  space-lg: 1.25rem
  space-xl: 1.5rem
  space-2xl: 2rem
  space-3xl: 2.5rem
  gutter-mobile: 1rem
  gutter-tablet: 1.5rem
  margin-mobile: 1.25rem
  margin-tablet: 2rem
  safe-bottom-nav: 5.5rem
---

## Brand & Style

This design system delivers an ultra-premium, frictionless personal finance experience inspired by native iOS sensibilities and contemporary physical-digital material synthesis. It blends high-end Cupertino minimalism with ethereal glassmorphic structures to transform routine financial auditing into an ambient, tactile ritual.

### Emotional Response & Personality
- **Serene Control:** Financial data often induces cognitive overload; the atmospheric background meshes and luminous glass layers inspire calm, clarity, and deliberate stewardship.
- **Architectural Precision:** Razor-sharp 1px crystalline inner rims, mathematically balanced typography, and tight micro-radii communicate security, institutional integrity, and computational precision.
- **Futuristic Tactility:** Frosted panels evoke machined optical crystal resting over dynamic, multi-spectral liquid gradients.

### Design Style Movement
- **Glassmorphism & iOS Modern:** Heavy dynamic backdrop filters (`backdrop-filter: blur(20px)` to `blur(40px)`), multi-tiered light-transmission surfaces, translucent edge highlights (`rgba(255, 255, 255, 0.4)` to `0.8`), and sub-surface chromatic diffusion.

## Colors

The palette balances ethereal environmental ambient tones with pinpoint, high-signal data markers. High contrast text ensures instant scannability against translucent planes.

### Primary Spectrum
- **Brand Primary (`#6366F1` - Electric Indigo):** Anchors primary calls-to-action, key visual targets, active bottom bar tab highlights, and elevated financial flows.
- **Secondary (`#06B6D4` - Vivid Cyan):** Used for auxiliary interactive triggers, analytical projections, multi-currency transitions, and chart highlights.
- **Success / Inflow (`#10B981` - Electric Emerald):** Denotes positive financial events, income logs, positive variances, and asset growth.
- **Critical / Outflow (`#F43F5E` - Radiant Coral):** Highlights expenditure spikes, debts, budget thresholds, and deletions.
- **Warning (`#F59E0B` - Amber Glow):** In-flight sync states, category threshold warnings, and pending settlements.

### Surface & Glass Tokens
- **Canvas Base:** Soft ambient background composed of multi-radial organic gradient layers using muted slate (`#CBD5E1`), soft lavender (`#E0E7FF`), and chilled teal (`#CCFBF1`).
- **Glass Base (`rgba(255, 255, 255, 0.65)`): The foundational card face.
- **Glass Elevated (`rgba(255, 255, 255, 0.82)`): Modal sheets, floating search filters, and active states.
- **Glass Recessed / Input (`rgba(255, 255, 255, 0.35)`): Data wells, text fields, and unselected segmented segments.
- **Glass Rim Subtle (`rgba(255, 255, 255, 0.45)`): Exterior stroke on resting surfaces.
- **Glass Rim Highlight (`rgba(255, 255, 255, 0.85)`): Top/left pseudo-directional lighting sheen.

### High-Contrast Neutrals
- **Text Dominant (`#0F172A` - Deep Charcoal):** Primary financial metrics, numbers, and core headlines.
- **Text Subdued (`#334155` - Slate):** Field labels, secondary categories, metadata, and timestamps.
- **Text Diminished (`#64748B` - Soft Slate):** Inactive iconography, placeholder text, and subtle grid dividers.

## Typography

Inter serves as the digital proxy for Apple SF Pro, ensuring native iOS typographic parity with high legibility across translucent layers and micro-screens.

### Typographic Hierarchy & Character
- **Financial Monospace Parity:** All numeric representations utilize tabular numeric alignment (`font-feature-settings: 'tnum' on, 'cv05' on`) to eliminate jitter during value updates, counter animations, or currency scrubbing.
- **Tight Kerning on Figures:** Currency and net worth balances use heavy negative letter tracking (`-0.02em` to `-0.03em`) to anchor substantial numbers compactly.
- **Upper-case Category Micro-Labels:** Small indicators (`label-sm`) leverage slight positive tracking (`+0.04em`) with medium to bold weights to maintain legibility against blurred backdrops.

## Layout & Spacing

The layout adopts a mobile-first, fixed-safe-area structural grid tailored to modern edge-to-edge smartphones. 

### Spacing Philosophy
- **4px Base Increments:** All gutters, paddings, and component bounds align strictly to a 4px/8px modular rhythm.
- **Card Padding Cadence:** Internal card padding is locked at `1.25rem` (20px) to balance edge proximity with dynamic glass blur boundaries.
- **Safe Boundary System:** Elements reserve `5.5rem` at the bottom of the viewport for floating, lens-blurred glass tab bars and primary thumb-accessible floating action hubs.
- **Adaptive Breakpoints:**
  - **Compact (0–599px):** Single-column stacked financial cards; horizontal scroll carousels for individual account cards; fixed vertical stream for transactions.
  - **Medium (600–1023px):** 6-column grid; two-column balance summary with co-located interactive transaction graphs and lists.

## Elevation & Depth

Visual hierarchy is constructed purely through light refraction, dynamic filtration, and atmospheric perspective rather than muddy drop shadows.

### The Refractive Stacking Hierarchy
1. **Atmosphere (Level 0):** Ambient animated SVG canvas gradient mesh mixing slate `#CBD5E1`, chilled lavender `#E0E7FF`, and pale teal `#CCFBF1`.
2. **Backdrop Base (Level 1):** Primary static structural groupings. Background: `rgba(255, 255, 255, 0.45)`, `backdrop-filter: blur(20px)`, `border: 1px solid rgba(255, 255, 255, 0.3)`.
3. **Interactive Cards (Level 2):** Actionable modules and transaction line items. Background: `rgba(255, 255, 255, 0.65)`, `backdrop-filter: blur(24px)`, `box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.06)`, `border: 1px solid rgba(255, 255, 255, 0.5)`.
4. **Floating Overlays & Modals (Level 3):** Bottom sheets, contextual menus, and persistent bottom navigation bars. Background: `rgba(255, 255, 255, 0.85)`, `backdrop-filter: blur(36px)`, `box-shadow: 0 16px 40px -8px rgba(15, 23, 42, 0.12)`, `border: 1px solid rgba(255, 255, 255, 0.75)`.

### Optical Highlights & Light Simulation
- **Top-Down Light Edge:** All panels simulate an ambient overhead spotlight using an internal gradient border or `box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.85)`.
- **Bottom Rim Drop:** Bottom borders diminish to `rgba(255, 255, 255, 0.2)` to emphasize directional light physics.

## Shapes

The interface embraces organic, friendly squircle geometries reminiscent of native iOS hardware contours.

### Corner Radii Guidelines
- **Primary Modules & Financial Cards:** Apply `1.5rem` (24px) for prominent balance summaries and expenditure groupings.
- **Nested Controls & Child Cells:** Use `1rem` (16px) for inner transaction rows, data chips, and input wells.
- **Action Triggers & Small Badges:** Render with full continuous pills (`9999px`) to create distinction from surrounding rectangular glass planes.

## Components

### Buttons
- **Primary Action (Glass-Gradient Core):** Linear gradient from `#6366F1` to `#06B6D4`, text `#FFFFFF`, rounded-pill (`9999px`), `box-shadow: 0 4px 16px 0 rgba(99, 102, 241, 0.35)`. Subtle `inset 0 1px 0 rgba(255, 255, 255, 0.35)`.
- **Secondary Action (Frosted Lens):** Background `rgba(255, 255, 255, 0.65)`, backdrop-filter `blur(20px)`, border `1px solid rgba(255, 255, 255, 0.6)`, text `#0F172A`. On active/pressed: background `rgba(255, 255, 255, 0.85)`.

### Chips & Filter Pills
- **State Inactive:** Background `rgba(255, 255, 255, 0.4)`, text `#334155`, border `1px solid rgba(255, 255, 255, 0.4)`.
- **State Active:** Background `#0F172A`, text `#FFFFFF`, border `1px solid transparent`, subtle shadow.

### Cards & Container Panels
- Single card units with background `rgba(255, 255, 255, 0.65)`, `backdrop-filter: blur(20px)`, border `1px solid rgba(255, 255, 255, 0.5)`. Internal layout uses 20px padding.
- Inner elements rest on transparent or recessed tinted tiers (`rgba(255, 255, 255, 0.3)`).

### Transaction Lists
- **Rows:** Borderless inside glass cards; segmented via `1px` subtle divider (`rgba(15, 23, 42, 0.05)`).
- **Category Icon Node:** Rounded-xl (`16px`) container, background `rgba(255, 255, 255, 0.8)`, border `1px solid rgba(255, 255, 255, 0.9)`, displaying bold colored category glyphs.
- **Value Metric:** Right-aligned tabular bold font; positive values colored in Electric Emerald (`#10B981`), negative in Radiant Coral (`#F43F5E`).

### Input Fields & Keypads
- Recessed wells using `rgba(255, 255, 255, 0.45)`, `backdrop-filter: blur(12px)`, border `1px solid rgba(255, 255, 255, 0.35)`. Focus state transitions border to `#6366F1` with an outer glow `0 0 0 3px rgba(99, 102, 241, 0.15)`.

### Floating Navigation Bar (iOS Glass Dock)
- Suspended `16px` above bottom viewport edge, rounded-pill profile (`9999px`), background `rgba(255, 255, 255, 0.7)`, `backdrop-filter: blur(28px)`, border `1px solid rgba(255, 255, 255, 0.6)`. Active tab displays an indigo indicator with an ambient glow blur beneath it.
