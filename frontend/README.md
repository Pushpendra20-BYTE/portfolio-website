# Portfolio frontend

Website of Pushpendra Singh Rathore: freelance services for clients and a portfolio for hiring teams. React 19, TypeScript and Vite, Three.js, and hand-written CSS.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type check + production build into dist/
npm run preview    # serve the built site
npm run lint
```

## Pages

| Address | File | For |
|---|---|---|
| `/` | `src/pages/Home.tsx` | Everyone: the film, from universe to dust |
| `/freelance/` | `src/pages/Freelance.tsx` | Clients: services, process, project planner, FAQ |
| `/portfolio/` | `public/portfolio/index.html` | Recruiters: the original portfolio, unchanged |
| `/work/<project>/` | `src/pages/ProjectPage.tsx` | One page per project |

The build writes a separate HTML file for each address. When you add a project, add it to both `src/data/content.ts` and `src/data/routes.json` (page title and description).

## The portfolio is a ready-made build

`/portfolio/` is the portfolio that was already live (branch `gh-pages`, commit 062d270), copied file by file: `public/portfolio/index.html`, `public/assets/` and `public/favicon.svg`. Nothing in `src/` affects it. Its source is commit a39ec74 on `main`; to change it, build it from there and copy the result again. It expects the site to live under `/portfolio-website/`, which is why that is the default address here, in development too. The rest of the site uses `icon.svg`.

## What to edit

| To change | Go to |
|---|---|
| Text, projects, services, FAQ, process | `src/data/content.ts` |
| WhatsApp button | `profile.whatsapp` in `src/data/content.ts` (empty hides it) |
| Projects the camera stops at | `stops` in `src/pages/Home.tsx` |
| Planets (colour, size, orbit) | `PLANETS` in `src/universe/engine.ts` |
| Colours and layout | `src/index.css` |
| Resume and certificates | `public/docs/` |
| Images | `public/media/` |

## The 3D scene

One canvas (`src/universe/`) sits behind every page. Each page section names the scene it wants, and scrolling moves the camera between them:

```html
<section data-scene="planet:hrms" data-side="1" data-dim="0.3">
```

Scenes: `galaxy`, `solar`, `planet:<project>`, `air`, `ocean`, `deep`, `dust`, `finale`. `data-side` puts the planet right (1) or left (-1); `data-dim` darkens the scene behind text.

## The "your business" preview

`src/components/Preview.tsx` (home and freelance pages) is a small working system made out to the visitor's own business; its wording, sample rows and planet colours are in `src/data/preview.ts`. A link can carry a name, which is handy when writing to a possible client:

```
/freelance/?for=Sharma%20Traders&type=shop#yours
```

Types: `shop`, `school`, `clinic`, `factory`, `ngo`, `service`.

Two things stay hidden until they are filled in, in `src/data/content.ts`: `price` on each service, and `reviews` (only real ones, with permission).

## Forms

The contact form and the project planner post JSON to the Spring Boot backend at `POST /api/contact`. Set its address at build time:

```bash
VITE_API_URL=https://your-backend.example.com npm run build
```

Without it, a production build opens the visitor's email app with the message filled in, and offers a copy button. In development the address is `http://localhost:8080`.

## Page text in the HTML

`npm run build` also renders every page to plain HTML (`src/entry-server.tsx`, called from `vite.config.ts`), so search engines and AI crawlers can read it without JavaScript. React then takes over the same markup. Because of this, components must not read `window`, storage or the current time while rendering; do that in an effect.

## Keyboard and motion

The mouse wheel is eased with Lenis (`src/lib/smooth.ts`); touch scrolling is left to the phone. On a slow device the scene lowers its own resolution until it runs smoothly. `Ctrl K` opens search. The pause button in the header stops all motion and is remembered; until a visitor uses it, the site follows their system's reduced motion setting (`src/lib/still.ts`).
