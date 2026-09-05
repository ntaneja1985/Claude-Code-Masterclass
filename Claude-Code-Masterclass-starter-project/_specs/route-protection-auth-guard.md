# Spec for route-protection-auth-guard

branch: claude/feature/route-protection-auth-guard
figma_component (if used): none

## Summary
Restrict access to route groups based on authentication state. Pages under `app/(public)/` (login, signup, splash `/`, `/preview`) should only be viewable to signed-out users, and pages under `app/(dashboard)/` (`/heists`, `/heists/create`, `/heists/[id]`) should only be viewable to signed-in users. Each group's layout uses the existing `useUser` hook to determine auth state and conditionally redirects users who don't belong in that group. While the auth state is still being determined (Firebase's initial check), each group's layout shows a simple loader instead of its normal content or performing a redirect.

## Functional Requirements
- `app/(public)/layout.tsx` uses `useUser` to read the current auth state.
- While `useUser`'s state indicates auth is still being determined (loading), the public layout shows a simple loader instead of rendering its children.
- Once auth state is determined and a user is signed in, the public layout redirects away from the current public page to the authenticated area (`/heists`).
- Once auth state is determined and no user is signed in, the public layout renders its children (the public page) as normal.
- `app/(dashboard)/layout.tsx` uses `useUser` to read the current auth state.
- While `useUser`'s state indicates auth is still being determined (loading), the dashboard layout shows a simple loader instead of rendering its children (including the `Navbar`).
- Once auth state is determined and no user is signed in, the dashboard layout redirects away from the current dashboard page to `/login`.
- Once auth state is determined and a user is signed in, the dashboard layout renders its children (`Navbar` + page content) as normal.
- The loader shown in both layouts is simple (e.g. a basic loading indicator or short text), consistent with the app's existing minimal/unstyled state, and does not need to be a shared/reusable component unless doing so is trivial.
- This protection applies at the layout level for every page within each route group, without needing per-page changes.

## Figma Design Reference (only if referenced)
- Not applicable — no new UI design is being introduced beyond a simple loading state.

## Possible Edge Cases
- A signed-in user directly navigates (types a URL or follows a link) to a public route like `/login` — should be redirected to `/heists` once auth state resolves, without ever flashing the login form.
- A signed-out user directly navigates to a dashboard route like `/heists/create` — should be redirected to `/login` once auth state resolves, without ever flashing dashboard content.
- The brief window where `useUser` reports "loading" on first render (e.g. hard refresh, direct navigation) — both layouts must show the loader rather than flashing the wrong page's content or performing a premature redirect based on an incomplete state.
- A user's auth state changes while they are already on a page in one of the groups (e.g. they sign out via another tab, or a session expires) — the relevant layout should react and redirect accordingly rather than leaving them on a page they no longer have access to.
- Rapid navigation between a public and dashboard route while auth state is still resolving — redirects should not fire based on stale or incomplete state, and should not cause redirect loops.
- The root splash page (`app/(public)/page.tsx`) currently has its own separate, not-yet-implemented redirect logic noted in a comment (logged in → `/heists`, logged out → `/login`) — clarify how this interacts with the new public-layout-level protection so the two redirect mechanisms don't conflict.

## Acceptance Criteria
- Visiting any `(public)` route while signed in results in being redirected to `/heists`, after a brief loader, with no flash of the public page's content.
- Visiting any `(public)` route while signed out renders that page normally, with no loader shown beyond the initial auth-state determination.
- Visiting any `(dashboard)` route while signed out results in being redirected to `/login`, after a brief loader, with no flash of dashboard content.
- Visiting any `(dashboard)` route while signed in renders that page normally (including the `Navbar`), with no loader shown beyond the initial auth-state determination.
- While auth state is being determined (`useUser`'s loading state), both layouts show a simple loader instead of their normal content, and no redirect is triggered yet.
- A change in auth state while a page in either group is already mounted (e.g. sign-out) triggers the appropriate redirect for the layout currently in view.

## Open Questions
- Should the root splash page (`/`) keep its own separate redirect logic (per its existing comment), or should it now simply rely on the new `(public)` layout's redirect behavior and drop its own special-cased logic? Splash page keeps its own redirect logic, this task is not meant to update the splash page
- Should redirects use Next.js's `redirect()` (server-side) or client-side navigation (e.g. `useRouter().replace()`) given `useUser` and the auth check are client-side (Firebase Web SDK)? Client side navigation
- Is a shared `Loader` component desirable now (for reuse across both layouts), or is duplicating a small inline loader in each layout acceptable for this scope? Simple text in each layout is fine, we'll upgrade later

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- The public layout shows a loader while `useUser` reports the loading state, and does not render children or redirect yet.
- The public layout redirects to `/heists` when `useUser` reports a signed-in user.
- The public layout renders its children when `useUser` reports no signed-in user.
- The dashboard layout shows a loader while `useUser` reports the loading state, and does not render children or redirect yet.
- The dashboard layout redirects to `/login` when `useUser` reports no signed-in user.
- The dashboard layout renders its children (including `Navbar`) when `useUser` reports a signed-in user.
