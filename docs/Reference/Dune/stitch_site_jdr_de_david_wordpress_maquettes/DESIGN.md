---
name: Imperium Karic
colors:
  surface: '#151310'
  surface-dim: '#151310'
  surface-bright: '#3c3935'
  surface-container-lowest: '#100e0b'
  surface-container-low: '#1d1b18'
  surface-container: '#211f1c'
  surface-container-high: '#2c2a26'
  surface-container-highest: '#373431'
  on-surface: '#e8e1dc'
  on-surface-variant: '#d4c4b5'
  inverse-surface: '#e8e1dc'
  inverse-on-surface: '#33302c'
  outline: '#9d8e81'
  outline-variant: '#50453a'
  surface-tint: '#f5bc7f'
  primary: '#f5bc7f'
  on-primary: '#492900'
  primary-container: '#bd8a52'
  on-primary-container: '#442600'
  inverse-primary: '#805522'
  secondary: '#b4c9dc'
  on-secondary: '#1e3241'
  secondary-container: '#354959'
  on-secondary-container: '#a3b8ca'
  tertiary: '#d6c4a6'
  on-tertiary: '#392f1a'
  tertiary-container: '#a29276'
  on-tertiary-container: '#362b16'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdcbc'
  primary-fixed-dim: '#f5bc7f'
  on-primary-fixed: '#2c1700'
  on-primary-fixed-variant: '#653e0c'
  secondary-fixed: '#d0e5f9'
  secondary-fixed-dim: '#b4c9dc'
  on-secondary-fixed: '#071d2c'
  on-secondary-fixed-variant: '#354959'
  tertiary-fixed: '#f3e0c1'
  tertiary-fixed-dim: '#d6c4a6'
  on-tertiary-fixed: '#231a07'
  on-tertiary-fixed-variant: '#51452e'
  background: '#151310'
  on-background: '#e8e1dc'
  surface-variant: '#373431'
typography:
  display-lg:
    fontFamily: Manrope
    fontSize: 56px
    fontWeight: '300'
    lineHeight: 64px
    letterSpacing: 0.06em
  display-lg-mobile:
    fontFamily: Manrope
    fontSize: 36px
    fontWeight: '300'
    lineHeight: 44px
    letterSpacing: 0.04em
  headline-lg:
    fontFamily: Manrope
    fontSize: 40px
    fontWeight: '300'
    lineHeight: 48px
    letterSpacing: 0.04em
  headline-lg-mobile:
    fontFamily: Manrope
    fontSize: 28px
    fontWeight: '300'
    lineHeight: 36px
    letterSpacing: 0.02em
  headline-md:
    fontFamily: Manrope
    fontSize: 28px
    fontWeight: '400'
    lineHeight: 36px
    letterSpacing: 0.02em
  headline-sm:
    fontFamily: Manrope
    fontSize: 22px
    fontWeight: '500'
    lineHeight: 30px
    letterSpacing: 0.01em
  title-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: 0.01em
  body-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
    letterSpacing: 0em
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
    letterSpacing: 0em
  body-sm:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: 0.01em
  label-lg:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.08em
  label-sm:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.1em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1.5rem
  margin: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 2rem
  space-xl: 3.5rem
---

## Brand & Style

This design system establishes an editorial, monumental, hushed, and political aesthetic tailored for the tabletop roleplaying game *DUNE — Aventures dans l'Imperium (les Mondes de Karic)*.

- **Brand Personality:** Literary, architectural, ceremonial, and deeply atmospheric. It evokes the quiet tension of imperial courtrooms, ancient stone archives, and desert-worn bronze.
- **Target Audience:** Roleplaying game masters, lore enthusiasts, and players seeking an immersive, distraction-free reading and campaign-planning experience.
- **Emotional Response:** Reverence, intrigue, clarity, and timeless gravitas.
- **Design Style:** A refined **Editorial Minimalism** fused with **Architectural Brutalism**—relying on generous negative space, disciplined typographic hierarchy, tonal surface layering, and crisp hairline rules rather than heavy ornamentation or excessive drop shadows.

## Colors

The palette is anchored in a warm, nocturnal dark mode that evokes obsidian, desert night, and burnished metal.

- **Backgrounds & Surfaces:**
  - **Warm Charcoal (`#171512`):** The primary canvas background, providing a deep, non-fatiguing foundation.
  - **Elevated Surface (`#25211a`):** Used for cards, sidebars, and content blocks to create subtle tonal separation from the canvas.
- **Text & Ink:**
  - **Sand Ivory (`#ead8b9`):** Primary body and display text, offering high legibility with a warm, literary softness instead of harsh pure white.
- **Accents:**
  - **Burnished Bronze (`#bd8a52`):** Primary accent for interactive elements, active states, ceremonial dividers, and key metadata.
  - **Nocturnal Blue (`#213544`):** Secondary accent reserved for political dossiers, faction callouts, and subtle structural contrast.
- **Readable Sand Panels:** For select editorial callouts or archival excerpts, use a muted sand-toned surface derived from `#ead8b9` with dark `#171512` ink to create striking, legible contrast.

## Typography

The design system relies exclusively on **Manrope** to achieve a cohesive, modern-architectural voice.

- **Monumental Headlines:** `display-lg` and `headline-lg` use light weights (`300`) with generous letter-spacing (`0.04em` to `0.06em`) to give chapter titles and house names an engraved, monumental presence.
- **Sober, Readable Body:** Long-form lore and rules use `body-md` (`16px` / `26px` line-height) or `body-lg` (`18px` / `28px` line-height) in regular weight (`400`) for effortless extended reading.
- **Ceremonial Labels:** Metadata, faction tags, and section eyebrows use `label-lg` and `label-sm` in uppercase with wide tracking (`0.08em`–`0.1em`).

## Layout & Spacing

The layout is built for full-width editorial immersion while maintaining a disciplined reading measure, fully compatible with native WordPress block structures (`alignfull`, `alignwide`, and standard content width).

- **Grid & Widths:** Full-bleed background bands (`100%` width) frame a centered content container capped at `1200px` (`75rem`) maximum width. Within this container, a 12-column fluid grid with `1.5rem` (`24px`) gutters organizes multi-column dossiers, character sheets, and media.
- **Responsive Adaptation:**
  - **Desktop (`>= 1024px`):** Full 12-column grid, `3.5rem` vertical section rhythm, `1200px` max container.
  - **Tablet (`768px - 1023px`):** Collapses to 8 columns; sidebars stack below primary lore.
  - **Mobile (`< 768px`):** Single-column flow with `1.5rem` outer margins and `2rem` vertical section spacing.

## Elevation & Depth

Depth is achieved through **tonal layers** and **low-contrast architectural outlines** rather than heavy drop shadows.

- **Tonal Layering:** Stepping from the `#171512` canvas to `#25211a` surfaces or `#213544` nocturnal panels establishes clear hierarchy without visual clutter.
- **Hairline Borders:** Subtle `1px` borders in low-opacity bronze (`rgba(189, 138, 82, 0.25)`) or muted sand (`rgba(234, 216, 185, 0.12)`) define card edges, tables, and blockquotes.
- **No Excessive Shadows:** Drop shadows are omitted on cards and containers to preserve a flat, printed-archival feel.

## Shapes

The shape language is **Soft** (`roundedness: 1`, `0.25rem` / `4px` base radius). This subtle softening prevents edges from feeling overly harsh or digital while preserving the sharp, architectural rigor of carved stone and bound manuscripts.

## Components

- **Buttons:**
  - *Primary:* Solid Burnished Bronze (`#bd8a52`) background with `#171512` dark ink, `label-lg` uppercase typography, and `0.25rem` radius.
  - *Secondary:* Transparent background with a `1px` `#bd8a52` border and `#ead8b9` text.
- **Cards & WordPress Blocks:**
  - Built on `#25211a` surfaces with `space-lg` (`2rem`) internal padding and a `1px` low-opacity bronze hairline border.
  - *Sand Panels:* High-contrast callout blocks using `#ead8b9` background and `#171512` text for rules summaries or in-universe decrees.
- **Chips & Faction Tags:**
  - Compact pills (`0.25rem` radius) using `#213544` Nocturnal Blue fill with `#ead8b9` text and `label-sm` typography.
- **Lists & Tables:**
  - Generous vertical rhythm (`space-sm` between items) separated by `1px` horizontal rules in `rgba(234, 216, 185, 0.12)`.
- **Input Fields:**
  - `#171512` background, `1px` border in `rgba(234, 216, 185, 0.2)`, transitioning to `#bd8a52` on focus.
- **Checkboxes & Radio Buttons:**
  - Crisp `1px` bronze-bordered controls that fill with `#bd8a52` and a `#171512` indicator when active.