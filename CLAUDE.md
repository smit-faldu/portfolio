@AGENTS.md

# Project notes

Personal portfolio for Smit Faldu (AI Engineer). Single page, Next.js 16 App Router,
React 19, Tailwind CSS 4, GSAP 3 (+ `@gsap/react`, ScrollTrigger). Deployed on Vercel
from `main` of `smit-faldu/portfolio`.

## Where things live
- `content/site.ts`: all copy and data (person, contact, experience, education,
  projects, skills). Source of truth is `resume.txt`; keep the phone number off the site.
- `app/page.tsx`: section order. `app/globals.css`: theme tokens, `grid-12` and
  `label` utilities, reduced-motion rules.
- `components/sections/*.tsx`: one file per section. `components/visuals/project-visuals.tsx`:
  the five live project tile visuals.
- `lib/use-year.ts`: visitor's current year (labels never go stale).
- `public/marble-head.webp`: Hero figure, cut out from a CC0 photo of The Met's
  "Marble head of a youth" (object 247994).

## Design rules ("Signal → System")
- One design direction per section. Each section has its own accent colour,
  mood and cursor interaction. No accent repeats between sections:
  Hero poppy `#e5322d` (samurai palette, grain, signal rings) · About orange ·
  Experience blue · Projects pink · Skills emerald · Contact violet (aurora).
- Each section sets `--color-accent`; text selection follows it automatically.
- Shared thread: Bricolage Grotesque + Geist Mono, 12-column `grid-12`,
  mono index labels ("0N / Name").
- Large text in each section should react to the cursor. Every effect needs a
  `prefers-reduced-motion` fallback and must work without hover on phones.
- Build and review one section at a time; get approval before the next.

## Gotchas
- Never put a GSAP opacity/scale tween and a CSS `transition-*` on the same node.
  Use an outer wrapper for GSAP and an inner node for CSS state.
- Don't put interactive children inside 3D-transformed (`preserve-3d`) parents:
  Chrome stops hit-testing them.
- SVG `filter: url(#…)` on HTML layers can render nothing in Chrome; prefer CSS `blur()`.

## Checks before pushing
`npm run lint` and `npm run build` must pass; check 1440×900 and 390×844.
