## Project Overview

Static portfolio site (`ijosueeh.dev`, v2.0.0) built with **Astro 5**, **Tailwind CSS v4**, **GSAP + ScrollTrigger**, **Lenis**, and **lucide-astro**. No React or client-side framework islands are used.

- Node: `>=22.23.4` (`.nvmrc`: `24.18.0`)
- Package manager: `pnpm` (`pnpm-workspace.yaml` maintains both `allowBuilds` for pnpm 11+ and `onlyBuiltDependencies` for pnpm 10.x on Cloudflare Pages)
- Output: static SSG in `dist/` with `site: 'https://ijosueeh.dev'`

## Commands

```bash
pnpm dev       # Start local dev server
pnpm check     # Run astro check (TypeScript & Astro diagnostics)
pnpm build     # Run astro check && astro build
pnpm preview   # Preview production build from dist/
```

## Architecture

- `src/layouts/BaseLayout.astro`: metadata/canonical, `ClientRouter` (View Transitions), `Preloader`, `SocialRail`, and `src/scripts/motion.ts`.
- `src/pages/`: `index.astro` and `proyectos/[slug].astro` (4 static project case studies).
- `src/data/`: typed content sources (`profile.ts`, `projects.ts`, `techIcons.ts`).
- `src/scripts/motion.ts`: initializes and tears down GSAP/ScrollTrigger/Lenis on `astro:page-load` and `astro:before-swap`.
- `src/assets/`: images optimized via `astro:assets` + `sharp`.
- `public/`: unprocessed static assets (`favicon.svg`, CV PDF).

## Conventions

- Keep `astro check && astro build` passing with 0 errors before pushing.
- Always clean up GSAP/ScrollTrigger/Lenis listeners on `astro:before-swap`.
- Do not re-add React, `.env.example` (unused), or duplicate unoptimized images in `public/`.
- Preserve `engines.node`, `.nvmrc`, `.npmrc`, and both `allowBuilds` and `onlyBuiltDependencies` in `pnpm-workspace.yaml`.
