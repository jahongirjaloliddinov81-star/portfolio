# JAHONGIR.DEV: portfolio

Live: https://jahongir-jaloliddinov.vercel.app

A black, editorial portfolio for Jahongir Jaloliddinov: a terminal-style intro, a pinned "selected work" stage where real project screens travel along a curved 3D ribbon, then about, playground and contact. English, Uzbek and Russian.

## Stack
React 19 · TypeScript · Vite · Tailwind CSS 4 · GSAP (ScrollTrigger) · Lenis · Lucide icons (CSS 3D for the ribbon, no WebGL)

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
| Projects (ribbon screens + detail pages) | `src/data/projects.ts` (images in `public/projects/`) |
| Toolkit and playground experiments | `src/data/content.ts` |
| All interface text in EN / UZ / RU, project blurbs, about and contact copy | `src/lib/i18n.tsx` |

Empty contact values are hidden automatically. To add a project, copy one entry in `projects.ts`, add its screenshots (up to six desktop screens per project go on the ribbon), and add its kind, role and blurb for each language in `src/lib/i18n.tsx`.

## Contact form
The form only sends when `VITE_CONTACT_ENDPOINT` is set (see `.env.example`), for example a Formspree form URL. Add it in Vercel → Project → Settings → Environment Variables and redeploy. Without it the form shows "Not connected" and never pretends to send.
If you use a service other than Formspree, add its domain to `connect-src` in `vercel.json`.

## Structure
```
src/
  sections/   Work (ribbon), About, Lab (playground), Contact
  components/ Intro, Chrome (wordmark, menu, top bar), Cursor, Assistant, ProjectDetail, ProjectWindow
  data/       editable content
  lib/        i18n, smooth scroll, environment checks
```

Performance and accessibility: the ribbon pauses off-screen and uses plain CSS 3D; `prefers-reduced-motion` turns off smooth scroll and easing; every screen and project is a real button, so the work stage works with the keyboard. The language choice is remembered on the device.

Deploys automatically to Vercel on every push to `main`.

## Pages and content (round 2)

- Hash routes: `#/work`, `#/work/<id>` (case study), `#/about`, `#/playground`, `#/contact`, with a page wipe between them (`src/lib/router.ts`).
- Intro: a character (`src/components/Walker.tsx`) pushes a black wall off the screen. Click or press a key to skip.
- Certificates and photos: add images to `public/collections/<id>/` and list them in `src/data/collections.ts` with a title and a caption per language. They then appear in the Work ribbon, the Playground grid and the About hero.
- The big split numbers on About come from `heroNumbers` in `src/data/site.ts`.
