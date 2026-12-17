# Yumna Haya Aqilah, portfolio

My portfolio site: https://portofolio-yumnahaya.vercel.app

Built with Next.js (App Router, static export), TypeScript and plain CSS. The badge in the hero is a small rope simulation written for this site, without a physics library. The chart that moves with the scroll uses real predictions for one engine. The house price charts are drawn in the browser from the public Ames Housing data, and the ROC curves are read from the figure in the Anemify report.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static files in out/
```

Vercel builds and deploys every push to the main branch.

## Where to edit

| What | Where |
|---|---|
| Project text, numbers and order | `lib/projects.ts` |
| Skills, and which project uses each one | `lib/skills.ts` |
| Email, LinkedIn, GitHub | `lib/links.ts` |
| Hero text and both sides of the badge | `components/Hero.tsx` |
| Badge movement | `components/Lanyard.tsx` |
| Scroll scene of the featured project | `components/EngineScene.tsx` |
| How I work, About and timeline | `components/About.tsx` |
| Demos inside the case studies | `components/Demos.tsx` |
| Anemify phone and ROC curve | `components/PhoneDemo.tsx`, `components/RocDemo.tsx`, `lib/roc.ts` |
| House price charts and estimator | `components/AmesDemo.tsx`, `lib/ames.ts`, `public/assets/ames.json` |
| Tool logos (from `simple-icons`) | `components/ToolIcon.tsx` |
| The cat, and what it says | `components/Cat.tsx` |
| Colors (the `--` values at the top) and layout | `app/globals.css` |
| Text and cards that appear on scroll | `components/Reveal.tsx` |
| Stack of cards on phones | `components/Deck.tsx` |
| Logo (Y with cat ears) | `app/icon.svg`, `app/apple-icon.png`, and the same drawing in `components/Mark.tsx` |
| Link preview image | `app/opengraph-image.png` |
| Photo and screenshots | `public/assets/` |
