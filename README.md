# LCARS Guide

A Star Trek TNG episode browser with a Star Trek LCARS-styled UI. Episode data is fetched from the [TVMaze API](https://www.tvmaze.com/api) (no API key required).

**Live site:** https://bushidocodes.github.io/lcars-guide/

## Development

Requires [pnpm](https://pnpm.io/) 11.5.0 and [Node.js](https://nodejs.org/) `^22.22.2 || ^24.15.0 || >=26.0.0`. `.npmrc` sets `engine-strict=true`, so `pnpm install` rejects any other Node version. npm skips the pnpm overrides and the `@swc/core` build-script allowlist.

```bash
git clone https://github.com/bushidocodes/lcars-guide.git
cd lcars-guide
pnpm install
pnpm run dev       # dev server with HMR at http://localhost:5173
pnpm run test      # run Vitest test suite
pnpm run build     # production build into dist/
```

## Stack

- Vite + React + TypeScript
- React Router v7 (hash-based routing)
- TanStack Query v5 for data fetching and caching
- Vitest + React Testing Library
- GitHub Actions for CI and deployment to GitHub Pages
