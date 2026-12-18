# personal-site-app

Brayser Bryce'r's personal site — React + Vite, CSS-first CRT (ADR-0001).
One single site: CV centerpiece, portfolio, blog (devlog + LinkedIn articles), contact.

## Stack

- React 19 + Vite + TypeScript (SPA, HashRouter — GitHub Pages has no rewrites)
- React Router
- Tailwind CSS v4 (utilities) + bespoke `src/styles/crt.css` for the CRT layer
- No 3rd-party component libraries (design system is first-party, ADR-0001)
- CSS-first CRT FX; PixiJS canvas is a phase-2 progressive enhancement
- Content: local Markdown compiled at build time (blog lands next)

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + build to dist/
```

## Deploy

Push to `main` → GitHub Actions builds and publishes to GitHub Pages
(<https://mad-js-dev.github.io/personal-site-app/>).
