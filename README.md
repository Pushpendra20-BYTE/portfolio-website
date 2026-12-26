# Portfolio Website

Personal portfolio of Pushpendra Singh Rathore.

**Live:** https://pushpendra20-byte.github.io/portfolio-website/

## Folders

| Folder | What it is |
|---|---|
| `frontend/` | The current website (React, TypeScript, Vite). This is what is live. |
| `backend/portfolio-backend/` | Spring Boot API for the contact form and projects, with a MySQL database |
| `archive/portfolio-v1/` | The old HTML/CSS/JS website, kept for reference |

## What to edit

| To change | Go to |
|---|---|
| Text, projects, skills, experience | `frontend/src/data/content.ts` |
| Resume and certificate PDFs | `frontend/public/docs/` |
| Images | `frontend/public/media/` |
| Page sections | `frontend/src/sections/` |
| Site styles (Cinema, Orbit) | `frontend/src/layouts/` |

## Run locally

Frontend (http://localhost:5173):

```bash
cd frontend
npm install
npm run dev
```

Backend (http://localhost:8080). Needs Java 21 and the environment variables `DB_PASSWORD` and `MAIL_PASSWORD`:

```bash
cd backend/portfolio-backend
./mvnw spring-boot:run
```

## Hosting

The live site is on GitHub Pages, served from the `gh-pages` branch. That branch holds only the built files, so pushing to `main` does not update the live site.

To update it, build with the site's sub-folder path (Git Bash):

```bash
cd frontend
MSYS_NO_PATHCONV=1 BASE_PATH=/portfolio-website/ npm run build
```

Then copy the contents of `frontend/dist/` to the `gh-pages` branch, keep `.nojekyll` and `404.html` there, and push.

The live site is built without `VITE_API_URL`, so its contact form opens the visitor's email app instead of calling the backend.
