# Hivaprod Technologies

The Hivaprod Technologies site: an immersive, WebGL-led single page for the
studio behind [G-ventZ](https://gventz.com/).

Built with React 19, TypeScript, Vite, Three.js / React Three Fiber, GSAP
ScrollTrigger, Framer Motion, Lenis and Tailwind CSS v4.

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-checks, then builds to dist/
npm run preview    # serve the production build
npm run typecheck
```

Node 20 or newer.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds and
publishes `dist/` to GitHub Pages. Enable it once under
**Settings → Pages → Source → GitHub Actions**.

`vite.config.ts` sets `base: './'`, so the same build works on a project
site (`<user>.github.io/hivaprod-website/`) and on a custom domain. For a
custom domain, add a `CNAME` file to `public/`.

## Replace these before launch

| What | Where |
| --- | --- |
| Contact email (`hello@hivaprod.com`) | `src/data/site.ts` |
| Production domain | `src/data/site.ts` and the `og:`/`canonical` tags in `index.html` |
| Social links | `src/data/site.ts` |
| Open Graph image (`/og.png`, 1200×630) | add to `public/`, referenced in `index.html` |

Everything else on the page is either real company detail or copy from the
brief. No statistics, clients, awards or business results are claimed
anywhere — don't add any that aren't true.

## Structure

```
src/
  App.tsx              page composition
  data/                all copy and content — edit here, not in components
    site.ts            brand details, nav, socials
    capabilities.ts    the six disciplines
    projects.ts        the portfolio
    approach.ts        process phases and principles
  sections/            one file per page section (Hero … Footer)
  components/          nav, cursor, preloader, reveals, product mockups
  three/               WebGL
    Stage.tsx          lazy mounting, fallbacks, error boundary
    HeroScene.tsx      hero environment
    ClosingScene.tsx   final CTA structure
    Core.tsx           displaced icosahedron
    Lattice.tsx        instanced cubes
    Field.tsx          particle field
    CameraRig.tsx      pointer parallax and scroll dolly
    formations.ts      the point clouds the lattice morphs between
    shaders/           GLSL
  lib/                 pointer/scroll store, device tiering, smooth scroll
```

### Adding a project

Append an object to `projects` in `src/data/projects.ts`. The Work section
renders whatever is in that array — each project gets its own case study with
screen switcher, and no component changes are needed.

## How the hero works

Scroll position drives a single `morph` value, 0 → 2:

| Scroll | Formation |
| --- | --- |
| 0 | a spherical shell around the glowing core |
| ~0.8–1.3 viewport heights | the Hivaprod mark — six blocks and an amber core |
| 2 | dispersed constellation, core faded out |

The mark gets a deliberate plateau so it is legible rather than passed
through. Mouse position and scroll are kept in a module-level store
(`src/lib/pointer.ts`) and read inside `useFrame`, so neither triggers a React
render.

## Performance and accessibility

- `src/lib/useDeviceTier.ts` profiles the device once and scales instance
  counts, particle counts, geometry detail, pixel ratio and postprocessing.
- Both scenes are lazy chunks; three.js never blocks first paint. The closing
  scene only mounts when its section approaches the viewport.
- Rendering pauses when the hero scrolls out of view or the tab is hidden.
- `prefers-reduced-motion` disables Lenis, the WebGL scenes and every
  entrance animation; a static composition in the same palette stands in.
- Devices without usable WebGL (including software rasterisers) get the same
  static fallback, and a scene that throws is caught by an error boundary
  rather than taking the page down.
- Semantic landmarks, a skip link, visible focus rings, labelled controls,
  and a `<noscript>` fallback with the contact address.
