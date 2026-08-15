# Voltage — Design System & Spec

A battery/performance utility for laptops. The brand idea: **nothing runs in the dark** — everything about the product's own interface should feel instrumented, live, and slightly electric. This doc is both a handoff spec and a regeneration prompt — feed the "Generation Prompt" section to a designer or another AI to reproduce this direction from scratch.

---

## Generation Prompt

> Design a dark, high-contrast landing page for "Voltage," a consumer desktop app that tracks which background processes are draining a laptop's battery and lets the user pause them in one click. Audience: people who work off battery a lot (freelancers, students, travelers) — not enterprise, not developers.
>
> Background is absolute black (`#000000`), not near-black — treat black as a real material, like an oscilloscope screen, not a "dark mode" tint. The one recurring motif is **electricity**: pulses, gauges, drain rates, live numbers. Typography splits into three roles — a condensed technical display face, a plain body face, and a monospace face reserved *only* for numbers that are "live" (battery %, drain rate, CPU load) so mono type becomes a signal, not decoration.
>
> Two accents only: an electric violet for primary actions/interactive elements, and a spark yellow reserved exclusively for live/real-time data — never used decoratively. This color-coding is a rule, not a preference.
>
> Signature interaction: replace the OS cursor with a small glowing dot that tracks the mouse exactly, trailed by a larger ring that eases behind it (lerp, not 1:1). On hover over any interactive element, the ring blooms and the dot shrinks/whitens. Buttons have a magnetic pull — they lean toward the cursor as it approaches. Respect `prefers-reduced-motion` and disable all of this on touch devices.
>
> Hero includes a live-updating oscilloscope-style pulse graph (two traces, one primary one ghosted) sitting above a stat readout (battery %, drain rate, processes flagged) — this is the page's thesis, shown before it's explained. Rest of the page: feature grid, a stylized in-app dashboard (not a screenshot — real gauges built from markup), one testimonial, two-card OS download panel, footer.

---

## 1. Design Tokens

### Color

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#000000` | Page background — true black |
| `--bg-alt` | `#050505` | Alternate section background |
| `--surface` | `#0D0D10` | Cards, panels |
| `--surface-hi` | `#141417` | Hover / elevated surface |
| `--border` | `#1E1E22` | Hairlines, dividers |
| `--violet` (primary) | `#7B5CFF` | Primary actions, links, interactive accents |
| `--spark` (data) | `#F5D949` | **Reserved exclusively for live/real-time values** — battery %, drain rate, the pulse trace, the "live" status dot. Never decorative. |
| `--text` | `#E8EAF0` | Primary text |
| `--text-dim` | `#8A90A0` | Secondary text |
| `--text-faint` | `#565D6E` | Tertiary / meta text |
| success | `#5EE0A0` | Positive state (e.g. battery health gauge) |

**Rule:** if a number on screen updates in real time, it's spark yellow and monospace. If it's static copy or a label, it isn't. This is the single color rule that keeps the palette from feeling arbitrary.

### Typography

| Role | Face | Weight(s) | Where |
|---|---|---|---|
| Display | Space Grotesk | 500 / 600 / 700 | H1–H3, logo, stat numbers |
| Body | Inter | 400 / 500 / 600 | Paragraphs, nav, buttons |
| Data / Mono | JetBrains Mono | 400 / 500 | Live readouts, eyebrows, OS/version metadata |

Type scale: 68 / 38 / 28 / 22 / 17 / 15 / 14 / 13 / 12px, tracked slightly tight (`-0.02em`) on display sizes.

### Spacing & Shape

- Base unit: 4px. Section padding: 96px vertical (56px on mobile).
- Radius: 8px (buttons/small controls), 12–16px (cards/panels), full (pills, dots).
- Max content width: 1180px; narrow content columns (hero copy, section intros): 520–680px.

### Elevation

No drop shadows on flat surfaces — separation comes from `--border` hairlines and background-tone shifts (`bg` → `surface` → `surface-hi`), consistent with the instrument-panel feel. The one exception is the app-preview window, which gets a soft ambient shadow to read as "floating."

---

## 2. Signature Interactions

### A. Custom cursor (the "crazy" element)
- Native cursor hidden (`cursor: none`) on non-touch devices only.
- **Dot**: 8px, spark yellow, glowing (box-shadow bloom), tracks the raw mouse position 1:1.
- **Ring**: 32px, 1px violet outline, ~55% opacity, trails the dot with easing (`lerp` factor ≈0.16 per frame via `requestAnimationFrame`) — this lag is what makes it feel alive rather than stuck to the pointer.
- **Hover state**: on any link/button/card, dot shrinks to 5px and turns white; ring blooms to 64px and turns spark yellow at full opacity.
- **Press state**: ring contracts to 22px on mousedown.
- **Magnetic buttons**: primary/secondary buttons track cursor position on `mousemove` within their bounds and translate up to ~±10px toward it, snapping back on `mouseleave`.
- Fully disabled under `(hover: none), (pointer: coarse)` — touch devices get the normal system cursor and no magnetic pull.

### B. Live pulse graph
- SVG polyline redrawn every frame with a sine base + wandering noise, not a static illustration — reinforces that the product's whole value prop is "always watching."
- A ghost second trace (violet, lower opacity) implies "before" vs "current," without needing a label.
- Readout numbers (battery %, drain rate) tick independently on their own randomized interval, decoupled from the frame rate of the graph itself.
- Frozen (no `requestAnimationFrame` loop) under `prefers-reduced-motion: reduce`.

---

## 3. Layout / Page Structure

```
Nav (sticky, blurred)
Hero
 ├─ eyebrow (live status pill)
 ├─ H1 + subhead
 ├─ dual CTA (Mac / Windows)
 └─ pulse panel (signature graph + readouts)
Stat bar (3-up, hairline dividers)
Features (4-up grid, hairline-separated cards)
App preview ("dashboard" built from real markup: 3 gauges + live process list)
Testimonial (single quote, no avatar carousel)
Download panel (2 OS cards + system requirements)
Footer (3-column link map)
```

Grid: 4-column feature grid → 2-column at tablet → 1-column at mobile. Stat bar and OS cards follow the same collapse pattern.

---

## 4. Components

**Buttons**
- Primary: violet fill, white text, 44px min height, 8px radius. Hover: lighten + glow shadow. Magnetic on desktop.
- Ghost/secondary: surface fill, 1px border, no shadow.
- All buttons ≥44px touch target regardless of visual size.

**Cards** (feature / OS / gauge)
- `surface` background, 1px `border`, 12–14px radius.
- Hover: background steps up to `surface-hi`; OS cards also lift 2px.

**Live readout**
- Label: 11px mono, `text-faint`, letter-spacing 0.05em, uppercase.
- Value: 20–22px mono, colored by state (spark = live/attention, success = healthy, violet = neutral count).

**Process row** (in app preview)
- Swatch dot (color-coded to match its trace/severity) + name + mono drain value + ghost "Quiet" button.
- High-drain values use spark yellow; everything else uses `text-dim`.

---

## 5. Copy Voice

- Second person, active voice, plain verbs: "see," "pause," "get warned" — not "leverage," "utilize," "empower."
- Numbers over adjectives: "+2.3 hrs," "140k installs," "4.8/5" rather than "blazing fast" or "trusted by thousands."
- Feature names describe what the user does or gets ("One-click quiet mode"), not how the system works internally ("Process suspension engine").
- No exclamation points, no "🚀," no manufactured urgency.

---

## 6. Accessibility

- All text meets WCAG AA contrast against its background (verify `text-dim` and `text-faint` specifically against `#000000` — both currently pass AA for their use as secondary/meta text at 13–14px).
- Custom cursor never removes the underlying focus system: `:focus-visible` still renders a visible spark-yellow outline for keyboard users, independent of the mouse cursor.
- All interactive targets ≥44px regardless of visual padding.
- `prefers-reduced-motion: reduce` disables: the pulse graph's animation loop, the live-blinking status dot. (Consider also disabling magnetic-button translation under this setting if you extend the build — currently only the two canvas/SVG-driven animations are gated.)
- Custom cursor and magnetic buttons are fully inert on touch/coarse-pointer devices — no dead zones or hidden functionality for touch users.

---

## 7. What Not to Do

- Don't use spark yellow for anything that isn't a live/real-time value — it will stop meaning anything.
- Don't add drop shadows to flat surfaces; separation comes from tone and hairlines only.
- Don't let the magnetic-button effect exceed ~10–12px of travel — past that it reads as broken rather than responsive.
- Don't reintroduce a warm/cream palette or acid-green-on-black — both are the default AI-generated look this direction is deliberately avoiding.
