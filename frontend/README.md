# Portfolio frontend

Personal portfolio of Pushpendra Singh Rathore. Built with React 19, TypeScript and Vite, with Tailwind CSS v4 for styling, GSAP (ScrollTrigger and SplitText) for animation, Lenis for smooth scrolling, and a hand-written WebGL shader in the hero.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type check + production build into dist/
npm run preview    # serve the built site
npm run lint
```

## Contact form

The form posts JSON to the Spring Boot backend at `POST /api/contact` (in `backend/portfolio-backend`). By default it uses `http://localhost:8080`. To point it at a deployed backend, set the URL at build time:

```bash
VITE_API_URL=https://your-backend.example.com npm run build
```

If the backend can't be reached, the form shows an "Email me directly" link instead.

## Where things live

| Path | What |
|---|---|
| `src/data/content.ts` | Every piece of text on the site: profile, experience, projects, skills, education. Edit this to update the content. |
| `src/sections/` | One file per page section |
| `src/components/` | Cursor, magnetic buttons, command palette (Ctrl+K), nav, preloader |
| `src/three/HeroCanvas.tsx` | The WebGL hero shader (no library, about 4 KB) |
| `src/lib/motion.ts` | GSAP and Lenis setup |
| `public/docs/` | Resume PDF and certificate PDFs |
| `public/media/` | Images, already compressed to WebP |

## Keyboard

- `Ctrl K`: command menu
- `Alt 1` to `Alt 6`: jump to a section, `Alt 0` goes back to the top
- `Alt T`: switch between light and dark theme

All motion turns off when the visitor's system asks for reduced motion.
