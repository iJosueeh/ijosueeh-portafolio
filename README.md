# `IJosueeh` · Portafolio

Portafolio personal y estudio de **Josue Royer Tanta Cieza (iJosueeh)** — Desarrollador Full-Stack e estudiante de Ingeniería de Software (UTP).

Construido como sitio estático con **Astro 5**, **Tailwind CSS v4**, **GSAP**, **Lenis** y **Lucide**, con transiciones de vista (`ClientRouter`) y desplegado en **Cloudflare Pages** sobre [`https://ijosueeh.dev`](https://ijosueeh.dev).

## Estado

Activo en producción (`v2.0.0`). Sustituye la versión anterior basada en React 19 / retro-pixel.

## Requisitos

- **Node.js** `>= 22.23.4` (fijado en `.nvmrc` con `24.18.0`)
- **pnpm** `>= 10.0.0` (compatible con pnpm 10.x en Cloudflare Pages y pnpm 11/12 local)

## Inicio rápido

```bash
pnpm install
pnpm dev
```

Abre `http://localhost:4321`.

## Comandos

| Comando | Descripción |
| :--- | :--- |
| `pnpm dev` | Inicia el servidor de desarrollo local (`astro dev`). |
| `pnpm check` | Ejecuta verificación estricta de tipos de Astro y TypeScript (`astro check`). |
| `pnpm build` | Ejecuta `astro check && astro build` y genera `./dist/` para producción. |
| `pnpm preview` | Sirve el build estático de `./dist/` en local. |

## Rutas generadas (SSG)

| Ruta | Contenido |
| :--- | :--- |
| `/` | Portada editorial, manifiesto, proyectos fijados, proceso, trayectoria, stack y contacto. |
| `/proyectos/lumina-core` | Caso de estudio: Lumina Core. |
| `/proyectos/jaldishop` | Caso de estudio: JaldiShop. |
| `/proyectos/elecciones-ieee-utp` | Caso de estudio: Elecciones IEEE UTP. |
| `/proyectos/jakky` | Caso de estudio: Jakky. |

## Estructura del proyecto

```text
public/              # Assets estáticos servidos sin procesar (favicon.svg, CV PDF)
src/
├── assets/          # Imágenes optimizadas con astro:assets + sharp
├── components/      # Componentes Astro (Hero, Navbar, ProjectsPin, Timeline, etc.)
├── data/            # Fuente de datos tipada (profile.ts, projects.ts, techIcons.ts)
├── layouts/         # BaseLayout.astro (SEO, ClientRouter, Preloader, SocialRail)
├── pages/           # index.astro y proyectos/[slug].astro
├── scripts/         # motion.ts (GSAP, ScrollTrigger, Lenis, ciclo de View Transitions)
└── styles/          # global.css (Tailwind CSS v4 y tokens de diseño)
```

## Despliegue en Cloudflare Pages

- **Build command:** `pnpm build`
- **Build output directory:** `dist`
- **Node:** definido en `.nvmrc` (`24.18.0`) y `package.json` (`engines.node >= 22.23.4`)
- **pnpm:** `pnpm-workspace.yaml` mantiene `allowBuilds` (pnpm 11/12) y `onlyBuiltDependencies` (pnpm 10.x) para `esbuild` y `sharp`, además de `overrides` para deduplicar `sharp` y `source-map-js`.
- No requiere variables de entorno.

## Contacto

- **Web:** [ijosueeh.dev](https://ijosueeh.dev)
- **GitHub:** [github.com/iJosueeh](https://github.com/iJosueeh)
- **LinkedIn:** [linkedin.com/in/ijosueeh](https://www.linkedin.com/in/ijosueeh)
- **Correo:** [royer.tanta27@gmail.com](mailto:royer.tanta27@gmail.com)
