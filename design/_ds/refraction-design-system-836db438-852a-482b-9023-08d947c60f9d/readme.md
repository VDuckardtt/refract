# Refraction Design System

> Design language for **Refract** — a premium dark-mode desktop application for vision correction and clinical prescription management.

---

## Product Overview

**Refract** is a professional clinical tool used by optometrists and ophthalmologists to enter, review, compare, and manage patient prescriptions. Think Raycast or Linear — not a consumer app. The aesthetic is premium clinical utility: precise, data-dense, and dark.

**Source:** This design system was authored entirely from the brand specification provided at project creation. No Figma file, codebase, or external assets were supplied.

---

## CONTENT FUNDAMENTALS

**Tone:** Authoritative, minimal, clinical. No filler text. No exclamation marks. No emojis.

**Voice:** Direct and professional. Assumes a trained clinician. Explanatory copy is kept to a minimum.

**Casing:**
- Section labels and eye identifiers (OD, OS): **ALL CAPS** only
- Navigation items and buttons: **Title Case** (Save Changes, not SAVE CHANGES)
- Body copy: **Sentence case**
- Never all-lower or all-upper for body text

**Numeric formatting:** Prescription values always carry a sign and 2 decimal places: `−1.75`, `+2.00`, `0.00`. The minus sign is a proper minus (`−`) not a hyphen (`-`). Separator characters (`/`, `×`) render in text-tertiary.

**Examples:**
- `OD  −1.75 / −0.50 × 110` — standard Rx notation
- `Rx Complete` — badge label, title case
- `Last updated 14 Nov 2024` — date in body copy, no "th/rd/nd"
- `Prescription expires in 12 months` — informational, sentence case

**No emoji.** No decorative punctuation.

---

## VISUAL FOUNDATIONS

### Color
Dark-only. The background stack runs from `#070B1E` (sidebar shell) through `#090D24` (main content) to `#0F1635` (cards/panels). No light backgrounds exist anywhere in the system.

Brand accent is a **purple-to-blue gradient** (`#7B5CF0 → #4B8AF0`, 135°). Use the gradient sparingly — primary CTAs and active brand moments only. The interactive blue (`#4B8AF0`) is the default link/action color.

Status palette: green (`#34D399`), amber (`#FBBF24`), red (`#F87171`), blue (`#60A5FA`). Each has a matching 12%-alpha background for badge fills.

### Typography
Two families:
- **Inter** (400/500/600/700) — all UI copy, labels, navigation
- **JetBrains Mono** (400/500) — prescription numbers, diopter readings, axis, PD values **only**

Type scale is tight: display (32/700), heading-xl (24/600) down to label (11/500, ALL CAPS). Line heights are compact (1.15–1.6). Tracking is negative for display/headings, slightly positive for labels and captions.

### Spacing
4px grid throughout. Card padding 24px. Page padding 32px horizontal / 24px top. Sidebar items 10px/16px. Density is intentionally high — this is a clinical tool, not a marketing page.

### Backgrounds & Surfaces
No imagery, no full-bleed photos, no illustrated backgrounds. Surfaces are flat dark panels with subtle 1px borders. Glass morphism (`rgba(15,22,53,0.85)` + `blur(24px)`) is reserved for floating overlays and tooltips only.

### Borders
All borders are semi-transparent blue tints. Three weights:
- `border-subtle` (`rgba(75,94,191,0.18)`) — resting state
- `border-default` (`rgba(75,138,240,0.28)`) — hover state
- `border-strong` (`rgba(75,138,240,0.5)`) — focus/active state

### Shadows & Glows
- `shadow-md` / `shadow-lg` — elevation for cards and panels
- `glow-brand` — primary buttons (persistent) and card hover states
- `glow-focus` — input/button focus ring (3px blue halo)
- `glow-blue` — active toggle tracks
- `glow-status-dot` — active (green) status indicators

Glows are diagnostic, not decorative. They communicate interactivity and state.

### Corner Radius
Highly controlled: 3px (badges), 4px (chips/segmented items), 8px (buttons, inputs), 12px (standard cards), 16px (feature cards), full (pills, toggles, progress bars).

### Animation & Motion
Transitions are functional, not decorative: 0.12–0.2s ease for color/border changes, 0.3s ease for progress fills, spring easing (`cubic-bezier(0.34,1.56,0.64,1)`) for the toggle thumb. No entrance animations on content. No looping decorative animations.

### Hover States
- Buttons: enhanced glow or bg-overlay fill + stronger border
- Cards: border-default + glow-brand (subtle)
- Interactive text: lightens toward `color-interactive-hover`
- Sidebar items: bg-overlay background

### Icons
Line style, 16–20px, stroke 1.5px. `text-secondary` at rest, `color-interactive` on hover. See ICONOGRAPHY below.

### Layout
Sidebar always 220px left (bg-base). Main content fills remaining width. Desktop-first at 1100px minimum. Page padding 32px horizontal.

---

## ICONOGRAPHY

No bespoke icon font or SVG sprite was provided. The design spec calls for line-style icons (16–20px, stroke 1.5px). **Lucide Icons** (CDN) is the recommended substitute — it matches the stroke weight and minimal aesthetic.

CDN: `https://unpkg.com/lucide@latest/dist/umd/lucide.min.js`

Usage in components:
- Default color: `var(--text-secondary)`
- Hover / active: `var(--color-interactive)`
- Size: 16px for inline/list use, 20px for primary actions
- Never fill icons; always stroke

No emoji are used as icons. No PNG icons in this system.

---

## FONTS

Both fonts are loaded from **Google Fonts CDN** (`tokens/fonts.css`). For production, self-host the woff2 binaries and replace the `@import` with local `@font-face` rules.

- **Inter** — https://fonts.google.com/specimen/Inter
- **JetBrains Mono** — https://fonts.google.com/specimen/JetBrains+Mono

---

## FILE INDEX

```
styles.css                  ← Global entry point (@imports only)
tokens/
  fonts.css                 ← Google Fonts import + font-family vars
  colors.css                ← All color custom properties
  typography.css            ← Type scale vars + utility classes
  spacing.css               ← Spacing scale, padding vars, border radius
  shadows.css               ← Shadow + glow tokens
components/
  actions/
    Button.jsx / .d.ts      ← Primary, secondary, ghost, danger
  forms/
    Input.jsx / .d.ts       ← Labeled text input
    Stepper.jsx / .d.ts     ← Rx numeric stepper (SPH, CYL, AX, ADD, PD)
    Toggle.jsx / .d.ts      ← On/off toggle switch
    Slider.jsx / .d.ts      ← Range slider
    Segmented.jsx / .d.ts   ← Segmented control (2–4 options)
  display/
    Card.jsx / .d.ts        ← Surface container
    Badge.jsx / .d.ts       ← Status/category pill
    StatusDot.jsx / .d.ts   ← 8px status indicator
    ProgressBar.jsx / .d.ts ← 4px brand-gradient progress bar
guidelines/
  colors-*.card.html        ← Color specimen cards
  type-*.card.html          ← Typography specimen cards
  spacing.card.html         ← Spacing scale
  shadows.card.html         ← Shadow + glow showcase
  radius.card.html          ← Border radius scale
ui_kits/
  refract/
    index.html              ← Interactive prescription editor app
readme.md                   ← This file
SKILL.md                    ← Agent skill definition
```
