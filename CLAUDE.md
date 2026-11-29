# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LCARS Guide is a Star Trek TNG episode browser with a Star Trek LCARS-styled UI. Episode data is fetched from the [TVMaze API](https://api.tvmaze.com/) (show ID 491, no API key required).

## Commands

Node.js must satisfy `engines.node` (`^22.22.2 || ^24.15.0 || >=26.0.0`). `.npmrc` sets `engine-strict=true`. Install and run scripts with pnpm; npm skips the lockfile overrides and the `@swc/core` build allowlist.

```bash
pnpm install        # install dependencies
pnpm run dev        # Vite dev server with HMR at http://localhost:5173
pnpm run build      # production build into dist/
pnpm run preview    # preview production build locally
pnpm run test       # run Vitest test suite (terminal, not browser)
pnpm run typecheck  # run tsc --noEmit type check
```

Lint via Biome. Run with:
```bash
pnpm run lint       # biome check .
```

## Architecture

**Entry point**: `index.html` at project root → `app/main.tsx` bootstraps the React app — wires up TanStack Query `<QueryClientProvider>`, React Router `<RouterProvider>`, and mounts to `#main` via `createRoot`. The default route redirects to `/seasons/4`.

**Routing**: React Router v7 using `createHashRouter` (data-router API). Route config in `app/main.tsx`:
- `AppContainer` is the layout route; it renders `<Outlet />` for child content
- `/` index route → `loader` redirects to `/seasons/4`
- `/seasons/:seasonId` → `<Episodes>` component

**Data flow**: `<Episodes>` reads `seasonId` from `useParams` and calls `useQuery` (TanStack Query v5) with key `['episodes']`. The query function fetches every TNG episode from TVMaze once. The component filters that list to the requested season while rendering. One shared cache entry serves every season, so switching seasons does not fetch again.

**Component structure**: `<AppContainer>` provides the LCARS chrome (top row, bottom row, left column season navigation from `app/components/LCARS/`). Page content renders via `<Outlet />` inside the center column. `<Episodes>` contains an inline `<EpisodeTable>` component that handles title filtering and column sorting with React state.

**Build**: Vite 6 + `@vitejs/plugin-react-swc` (SWC for JSX/TSX transform). CSS is imported directly in `app/main.tsx`. TypeScript is checked separately with `pnpm run typecheck` (`tsc --noEmit`); SWC strips types at build time without checking.

**Tests**: Vitest + React Testing Library. Test files live in `tests/`. Run with `pnpm run test` (outputs to terminal).

## Biome Config

Biome (`biome.json`) handles lint and format for `app/` and `tests/`. Recommended rules with a11y off; React hooks correctness is covered by Biome's correctness rules.
