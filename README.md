# Smit Faldu — Portfolio

Personal site of Smit Faldu, AI Engineer (agentic AI, multi-agent systems, RAG/GraphRAG,
real-time voice agents).

Live: https://smitportfolio-three.vercel.app

## Concept: "Signal → System"

One page, six sections, each with its own design direction, accent colour and cursor
interaction, tied together by one type pair and a 12-column grid.

| # | Section | Direction | Cursor / motion |
|---|---------|-----------|-----------------|
| 01 | Hero | Kinetic variable type on a grainy samurai-palette field | Name letters thin near the cursor; marble head smears with pointer speed (desktop) |
| 02 | About | Editorial spread | Loupe recolours the pull-quote |
| 03 | Experience | Swiss grid table | Cursor reveals the 12 column guides |
| 04 | Projects | Bento grid | Five live SVG visuals react to the pointer |
| 05 | Skills | Logo orbit | Hover a planet to stop its ring and see where it was used |
| 06 | Contact | Aurora glow | Light follows the cursor and tints the big type |

All motion has a `prefers-reduced-motion` fallback.

## Stack

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · GSAP 3 + ScrollTrigger ·
`next/font` (Bricolage Grotesque, Geist Mono) · `simple-icons` for tool logos.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

Content lives in `content/site.ts`; sections in `components/sections/`.
Pushes to `main` deploy to Vercel.

## Credits

Hero figure: *Marble head of a youth*, ca. 41–54 CE, The Metropolitan Museum of Art,
Open Access (CC0). Tool logos: Simple Icons (CC0).
