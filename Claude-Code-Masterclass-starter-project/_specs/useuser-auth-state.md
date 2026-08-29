# Spec for useuser-auth-state

branch: claude/feature/useuser-auth-state
figma_component (if used): none

## Summary
Introduce a global, real-time authentication state solution centered on a `useUser` hook. The hook exposes the currently signed-in Firebase user (or `null` when signed out) to any page or component in the app, backed by a single realtime listener on Firebase Auth's state rather than one-off checks scattered across the codebase. This spec covers only the state layer — subscribing to and exposing auth state. Sign-up, login, and logout flows (the actions that change auth state) are explicitly out of scope and will be specced separately.

## Functional Requirements
- Provide a `useUser` hook that any page or component can call to read the current authentication state.
- The hook returns `null` when no user is signed in, and a user object (containing at least the fields needed to identify/display the signed-in user, e.g. uid, email) when a user is signed in.
- Auth state is sourced from a single, shared, real-time listener on Firebase Authentication's sign-in state (not a per-hook-call listener), so multiple components calling `useUser` simultaneously do not create redundant subscriptions.
- When the underlying Firebase auth state changes (e.g. a user becomes signed in or signed out through some other part of the app), every component using `useUser` re-renders with the updated value automatically, without a manual refresh or page reload.
- The hook must be usable from both `app/(public)/*` and `app/(dashboard)/*` route groups, and from any nested component within either.
- Expose a way for consumers to distinguish "auth state is still being determined" (initial load, before Firebase has reported the first state) from "determined and signed out," so pages don't flash incorrect content while auth is resolving.
- Replace/update any existing places in the codebase that currently reference or assume a user's signed-in state (e.g. the splash page's login/logged-in redirect logic, and the Navbar) to source that state from `useUser` instead of any ad hoc or placeholder logic.
- The listener and hook must work correctly across client-side navigation between routes without re-subscribing unnecessarily or losing state.

## Figma Design Reference (only if referenced)
- Not applicable — this is a state-management feature with no new UI.

## Possible Edge Cases
- A component calls `useUser` before the global listener has received its first callback from Firebase (initial app load) — the hook should reflect a distinct "loading/unknown" state rather than incorrectly reporting `null`.
- Multiple components across different route groups call `useUser` at the same time — all should receive consistent, synchronized values.
- The user's sign-in state changes while several pages/components using `useUser` are mounted simultaneously — all consumers should update together.
- The app is rendered on the server (Next.js SSR/RSC) where no Firebase Auth session exists client-side yet — the hook's behavior in server-rendered output vs. client hydration should not cause a mismatch/flicker.
- Rapid auth state changes in succession (e.g. state flips quickly) should not cause stale or out-of-order values to be shown.
- Firebase Auth listener errors or fails to initialize (e.g. misconfiguration) — consumers should not crash the app; the hook should degrade to a safe, defined state.
- Component using `useUser` unmounts while the underlying listener is still active — no memory leaks or lingering subscriptions tied to unmounted components.

## Acceptance Criteria
- A `useUser` hook exists and can be imported and called from any page or component in the app.
- Calling `useUser` returns `null` when signed out and a user object when signed in, reflecting real Firebase Authentication state.
- Only one underlying real-time subscription to Firebase Auth state is created regardless of how many components call `useUser`.
- When sign-in state changes elsewhere in the app, all mounted components using `useUser` reflect the new state without requiring a manual refresh.
- Consumers can tell the difference between "still determining auth state" and "determined: signed out."
- Existing code that references or assumes user sign-in state (splash page redirect logic, Navbar, and any other identified spot) is updated to use `useUser` as its source of truth.
- No new signup, login, or logout UI/logic is introduced as part of this feature.

## Open Questions
- What shape should the "user object" take — the raw Firebase `User` type, or a trimmed-down app-specific shape (e.g. just uid/email)?
- Should the splash page's redirect logic (`/` → `/heists` or `/login`) be implemented as part of this feature now that `useUser` exists, or left as a follow-up once login/signup/logout flows are specced?
- Where should the shared listener/provider live — a React Context provider wrapping the app in the root layout, or a subscription manager outside React (e.g. a module-level store) that `useUser` reads from via `useSyncExternalStore`?
- Is there any existing placeholder/mock user state in the codebase today that needs to be identified and removed as part of "update any place that currently accesses the user"?

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- `useUser` returns `null` when the underlying auth listener reports no signed-in user.
- `useUser` returns a user object when the underlying auth listener reports a signed-in user.
- `useUser` reflects a distinct loading/unknown state before the first auth state callback fires.
- Multiple components using `useUser` at once stay in sync when the underlying auth state changes.
- Any updated consumer (e.g. splash page or Navbar) renders the correct branch of UI/logic based on the value `useUser` provides, for both signed-in and signed-out states.
