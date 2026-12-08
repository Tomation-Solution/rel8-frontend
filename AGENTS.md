# Rel8 Members Portal — Conventions

Coding practices mirror the E-MetricSuite / Rhoblo standard set, adapted to this members app. Product, payments, and redesign notes live in `CLAUDE.md` and `REDESIGN.md`.

## Before making changes

- Before updating or writing any code to a file, first confirm with the user: (1) what will be done, (2) the exact files to be changed, (3) how critical the change is, and (4) how it affects existing code
- Do not begin editing files until the user confirms the plan
- Implementation uses **test-driven development** (red → green → refactor) — see Testing below
- Before building any screen, check the backend (`Rel8-Backend-Nordjs-2025`) and admin (`Rel8-Admin-Version-2`) — this app still calls some renamed/deleted routes

## Package manager

- Always use **yarn** (this repo has `yarn.lock`) — never npm/pnpm. Do not commit `package-lock.json`

## Code style

- TypeScript strict mode — no `any` unless absolutely necessary
- ES modules only (`import`/`export`, never `require`)
- No inline comments in code
- Correctness gate: `yarn build` (`tsc && vite build`); fast check: `npx tsc --noEmit`

## Architecture

- React + Vite under `src/`
- **Current stack debt:** React 18 + legacy `react-query` v3 + yup — migrate toward React 19 + `@tanstack/react-query` v5 + zod to match admin/mobile (do not mix v3 and v5 hook APIs in the same PR)
- Until that migration lands: positional `useQuery(key, fn, opts)` / `useMutation(fn, opts)` / `isLoading` — do **not** copy admin v5 hook code
- Tailwind; redesign primitives in `src/components/ui/`
- API: `src/api/` (one folder per resource); axios via `src/api/baseApi.ts` (`apiTenant`, `apiTenantAxiosForm`)
- Pages under `src/pages/` (`auth/`, `dashboard/<feature>/`)
- Payments: **`src/api/paystack-api.ts`** is the single entry — read `CLAUDE.md` Payments before touching money code

## File size & modularity

- **MAX 350 lines per file.** Split when exceeding
- Pages compose; move orchestration into hooks/API modules
- Always mirror the closest existing page / `components/ui` primitive — see `REDESIGN.md`

## Code duplication / reuse

- **Zero tolerance for duplication.** Search `src/components/ui/`, `src/components/`, `src/api/`, `src/utils/`, `src/hooks/`, and sibling Rel8 apps before creating anything new
- Never invent a second Button, Field, Table, StatusPill, or payment panel when one exists in `src/components/ui/` or `src/components/payments/`
- See `.cursor/rules/reuse-before-create.mdc`

## Separation of concerns

- Pages compose UI and wire props
- API calls live in `src/api/` — never inline axios URLs in pages for new work
- Shared toast via the local `Toast()` wrapper — do not invent a second toaster
- Keep route/page files thin
- See `.cursor/rules/separation-of-concerns.mdc`

## Forms and interactions

- Form fields → **react-hook-form** + **yup** (current stack) + shared `Field` / form components + `src/api/` in `onSubmit` — never plain `useState` for new form field state
- Target after stack modernization: **zod** like admin/mobile — migrate a form when you rework it as part of the zod cutover
- Button-only mutations → **react-query** `useMutation` + API module — do not introduce react-hook-form
- **Do not mix** `useMutation` and react-hook-form in the same flow
- Mutating button actions open a **confirmation dialog/modal** first
- Prefer the backend `message` for toasts; do not replace it with a generic line
- Async actions use shared **`Button`** `isLoading` — never hand-rolled spinner/label swaps. If a loading label is needed, extend `Button` with `loadingText`
- Required fields first; optional/advanced in Advanced — see `.cursor/rules/frontend-form-field-layout.mdc`

## Perceived performance

- Feedback on press via `Button` `isLoading`
- Progress for long work (uploads, payments, multi-step)
- Confirm important success (payments, registrations, votes); failures explain how to fix
- Never blank screens — use existing loaders / empty states / redesign skeletons
- See `.cursor/rules/frontend-perceived-performance.mdc`

## Data fetching

- react-query v3 only for new server state until the TanStack v5 migration — never ad-hoc `useEffect` + `fetch` in pages
- Stable query keys; disable dependent queries when ids are missing
- Invalidate/refetch on mutation success using the installed react-query APIs

## API endpoints

- Define every backend path in `src/api/` before use
- Never hardcode URL strings in components/pages
- Never duplicate an endpoint definition — payments go through `paystack-api.ts`

## Mobile responsiveness

- Every new or revamped screen must work on phone and tablet — see `.cursor/rules/frontend-mobile-responsive.mdc`
- No horizontal page scroll; touch targets ≥ 44px for icon controls; verify at ~375px and ~768px

## Testing — test-driven development (mandatory)

Work follows **TDD**. Do not build pages/hooks first and “add tests later.”

1. **Red** — write a failing Vitest test for the intended behavior
2. **Green** — implement the minimum code to pass
3. **Refactor** — clean up while tests stay green; keep files ≤ 350 lines

### Rules

- Write tests **before or with** the change — never leave them to a backlog or a follow-up PR for the same feature
- Prefer **Vitest**, mock the API — never hit the real backend in tests
- Every new feature, mutation, or screen needs coverage of: (1) happy path, (2) loading/error states, (3) mutation flow
- Keep test files under 350 lines
- Never mark work complete on `yarn build` alone
- See `.cursor/rules/testing.mdc`

## Git

- Conventional commits: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, etc.
- Long-lived branches: `development`, `staging`, `main`
- Use a dedicated `feat/`, `fix/`, or `bug/` branch — never commit feature work straight to `main`, `staging`, or `development`
- PR into `development` first; promote `development` → `staging` → `main`
- Delete merged branches only after explicit user approval

## Related repositories

- Backend: `/Users/apple/Documents/backend/Rel8-Backend-Nordjs-2025`
- Admin: `/Users/apple/Documents/frontend/Rel8-Admin-Version-2`
- Public website: `/Users/apple/Documents/frontend/rel8-website-2025`
- Mobile: `/Users/apple/Documents/frontend/Rel8-membership-mobile`
- Product / payments / redesign: `CLAUDE.md`, `REDESIGN.md`
