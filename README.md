# JAHONGIR.DEV: immersive 3D portfolio

Live: https://jahongir-jaloliddinov.vercel.app

An interactive 3D portfolio for Jahongir Jaloliddinov: a WebGL "digital universe" hero, an orbit globe of real project screens, a live experiments lab and a neon city contact scene.

## Stack
React 19 · TypeScript · Vite · Tailwind CSS 4 · Three.js + React Three Fiber · GSAP (ScrollTrigger) · Lenis · Lucide icons

## Run it
```powershell
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

## Edit content (no code changes needed)
| What | File |
|---|---|
| Name, contact links, availability badge | `src/data/site.ts` |
| Projects (globe cards + detail pages) | `src/data/projects.ts` (images in `public/projects/`) |
| About text, toolkit, lab experiments, process | `src/data/content.ts` |

Empty contact values are hidden automatically. To add a project, copy one entry in `projects.ts`, add its screenshots, and every screenshot becomes a card on the globe.

## Contact form
The form only sends when `VITE_CONTACT_ENDPOINT` is set (see `.env.example`), for example a Formspree form URL. Add it in Vercel → Project → Settings → Environment Variables and redeploy. Without it the form shows "Not connected" and never pretends to send.
If you use a service other than Formspree, add its domain to `connect-src` in `vercel.json`.

## Structure
```
src/
  sections/   Hero, Projects (orbit globe), About, Toolkit, Lab, Process, Contact
  three/      HeroScene, CityScene, shaders (lazy-loaded WebGL)
  components/ Loader, Nav, Cursor, ProjectDetail, UI helpers, fallbacks
  data/       editable content
  lib/        smooth scroll, environment checks
```

Performance and accessibility: 3D scenes load lazily and pause off-screen; phones get lighter scenes; `prefers-reduced-motion` disables smooth scroll and heavy motion; without WebGL a 2D fallback is used. Full keyboard support on the globe (arrow keys, Enter, Escape).

Deploys automatically to Vercel on every push to `main`.
