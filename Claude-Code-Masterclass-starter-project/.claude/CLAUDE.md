# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Pocket Heist — a Next.js app for creating and assigning small office "heists" (tasks/missions). Starter project for the Claude Code Masterclass; most pages are currently unstyled shells with no backend/data layer wired up yet.

## Commands

```bash
npm run dev      # start dev server (http://localhost:3000)
npm run build    # production build
npm run start    # run production build
npm run lint     # eslint
npm test         # vitest (watch mode by default)
```

Run a single test file: `npx vitest run tests/components/Navbar.test.tsx`
Run tests matching a name: `npx vitest -t "renders the Create Heist link"`

## Architecture

**Route groups split public vs. authenticated UI.** `app/(public)/` (login, signup, splash `/`, `/preview`) uses a layout that just applies a `public` class for public-specific typography. `app/(dashboard)/` (`/heists`, `/heists/create`, `/heists/[id]`) uses a layout that renders the shared `Navbar` plus `<main>`. The root `/` page (`app/(public)/page.tsx`) is intended purely as a splash/router: redirect logged-in users to `/heists` and logged-out users to `/login` — this logic is not yet implemented.

**Styling: Tailwind v4 theme tokens + CSS Modules.** `app/globals.css` defines the design system as `@theme` custom properties (`--color-primary`, `--color-dark`, etc.) plus a few generic layout utility classes (`.page-content`, `.center-content`, `.form-title`, `.btn`) used across pages via plain `className` strings. Component-local styles (e.g. `components/Navbar/Navbar.module.css`) use CSS Modules and pull in the theme via `@reference "../../app/globals.css"` so `@apply` can use the same tokens. Follow this pattern — generic/shared classes in `globals.css`, component-specific styles in a co-located `.module.css` — rather than inlining styles.

**Components follow `components/<Name>/<Name>.tsx` + `<Name>.module.css` + `index.ts`.** The `index.ts` is a barrel re-export (`export { default } from "./<Name>"`), so consumers import via `@/components/<Name>`. Where a component varies only by copy/behavior for a small set of variants (e.g. `AuthForm`'s `mode: "login" | "signup"` prop), prefer one parameterized component with an internal per-variant lookup over duplicating near-identical components.

**Path alias**: `@/*` maps to the repo root (see `tsconfig.json`), e.g. `@/components/Navbar`.

**Testing**: Vitest + jsdom + Testing Library (`@testing-library/react`, `jest-dom` matchers loaded globally via `vitest.setup.ts`). Tests live under `tests/`, mirroring the source path being tested (e.g. `components/Navbar/Navbar.tsx` → `tests/components/Navbar.test.tsx`), not co-located with source.

**Feature workflow uses `_specs/` and `_plans/`.** The `/spec` custom command (`.claude/commands/spec.md`) turns a short feature idea into a markdown spec following `_specs/template.md`, saved as `_specs/<feature-slug>.md`, and switches to a `claude/feature/<feature-slug>` branch. Planning that spec saves the resulting implementation plan to `_plans/<feature-slug>.md` before any code is written. The `/component` custom command (`.claude/commands/component.md`) drives new UI components through TDD: write tests first, confirm they fail, build the component, then iterate until they pass.

- Dont use semicolons for Javascript or Typescript code
- Dont apply tailwind classes directly in component templates unless essential or just 1 at most. If an element needs more than a single tailwind class, combine into a custom class using the `@apply` directive
- **important** When implementing any lib/framework-specific features, ALWAYS check the appropriate lib/framework documentation using the Context7 MCP Server before writing any code.