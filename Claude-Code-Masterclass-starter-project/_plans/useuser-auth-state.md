# Implementation Plan: useUser Auth State

Spec: `_specs/useuser-auth-state.md`
Branch: `claude/feature/useuser-auth-state`

## Context

Pocket Heist has Firebase installed and initialized (`lib/firebase.ts` exports a `firebaseApp` singleton), but nothing in the app reads or reacts to authentication state yet. This plan introduces a single, app-wide source of truth for "who is signed in right now" via a `useUser` hook, so any future feature can read auth state consistently without standing up its own Firebase listener. Sign-up/login/logout actions are explicitly out of scope — this is state-reading only.

Keep this change as small as possible: build only the hook and its backing store, and touch existing files only where the spec requires it. Do not add speculative flexibility (extra state fields, listener teardown machinery, new UI) that nothing in the spec or the current codebase asks for.

## Resolved Open Questions (from the spec)

1. **User object shape** — a trimmed `AppUser` type (`uid`, `email`). The raw Firebase `User` object exposes token-manager internals that no consumer needs; a one-line mapper keeps the conversion in one place.
2. **Splash page / Navbar updates** — investigation confirmed neither file currently contains any placeholder/ad hoc user logic (both are fully static today) — there is nothing in either to "replace" with `useUser`. Wiring the hook into them now with no behavioral effect (no redirect, no conditional UI) would just be an unused call and an unnecessary Server→Client Component conversion, which contradicts "minimal changes." These are left untouched in this pass; leave a follow-up note (below) so the next feature that gives them a reason to read auth state (the redirect logic, a user menu) wires `useUser` in at that point, when there's something real for it to do.
3. **Shared listener location** — a module-level external store (`lib/userStore.ts`) read via `useSyncExternalStore`. No Context provider, no layout changes — the smallest wiring that satisfies "single shared listener, usable anywhere."
4. **Loading vs. signed-out** — return `{ user, isLoading }` (two fields) rather than a larger discriminated union. `isLoading: true` means "still determining"; once `false`, `user` is authoritative (`AppUser | null`). This is the minimum shape that satisfies the spec's requirement to distinguish loading from signed-out — no extra `"error"` status is introduced (see Error Handling below).

## New Files

### `lib/auth.ts`
- `export const firebaseAuth = getAuth(firebaseApp)`, reusing the existing `firebaseApp` from `lib/firebase.ts`.

### `lib/userStore.ts` (the only non-trivial new file)
- `type AppUser = { uid: string; email: string | null }`
- `type UserState = { user: AppUser | null; isLoading: boolean }`
- A single `onAuthStateChanged(firebaseAuth, ...)` listener started once at module load (not lazily/ref-counted — this is a small app-wide singleton store that lives for the app's lifetime, so teardown machinery is unnecessary complexity).
- `subscribe(callback: () => void): () => void` — registers a React callback in a module-level `Set`, returns a function that removes it. Does not touch the Firebase listener.
- `getSnapshot(): UserState` — returns the current cached state (stable reference, replaced only on real change).
- `getServerSnapshot(): UserState` — returns a static `{ user: null, isLoading: true }` so SSR output and first client render match.

### `hooks/useUser.ts`
- `export default function useUser(): UserState { return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) }`, importing from `@/lib/userStore`. No barrel file (flat, like `lib/`).

## Modified Files

None. `components/Navbar/Navbar.tsx` and `app/(public)/page.tsx` are left untouched in this pass — see Open Question 2. This is a state-only feature; nothing in the app yet has a reason to call `useUser()`, and wiring it into a component with no resulting behavior change isn't a real update, just dead code.

**Follow-up note (not part of this plan):** once the splash-page redirect or a Navbar user-menu feature is specced, that feature should call `useUser()` at the point it actually needs the value — the hook and store built here are ready for that without any further plumbing.

## Error Handling

- Wrap the `onAuthStateChanged` call in `lib/userStore.ts` with an error callback that logs and leaves `isLoading` as `false`, `user` as `null` — i.e., failures degrade to "signed out" rather than crashing or introducing a distinct error state. This satisfies the spec's "consumers should not crash the app" requirement with no new type/state surface.

## Test Plan

### `tests/lib/userStore.test.ts` (new — the store is where the real logic lives)
Mock `firebase/auth`'s `getAuth`/`onAuthStateChanged` with `vi.mock`, capturing the registered callback.
1. `getSnapshot()` starts as `{ user: null, isLoading: true }`.
2. Invoking the captured callback with `null` → snapshot becomes `{ user: null, isLoading: false }`.
3. Invoking the callback with a fake user (`{ uid, email }`) → snapshot becomes `{ user: { uid, email }, isLoading: false }`.
4. `onAuthStateChanged` is called exactly once even if `subscribe` is called multiple times (confirms one shared listener).

### `tests/hooks/useUser.test.tsx` (new — thin, since store tests cover the logic)
Same mock; one test rendering a component that calls `useUser()` and asserting it reflects a signed-in and a signed-out update, confirming the hook re-renders on store changes.

No new/extended tests for Navbar or the splash page — their only change is calling a hook with no new render branch, so nothing observable to assert beyond what's already covered by their existing tests continuing to pass.

## Implementation Order

1. `lib/auth.ts`
2. `lib/userStore.ts` + `tests/lib/userStore.test.ts`
3. `hooks/useUser.ts` + `tests/hooks/useUser.test.tsx`
4. Run `npm test` and `npm run lint`

## Conventions Applied
- No semicolons in new/edited `.ts`/`.tsx` files.
- Firebase/React APIs match Context7-confirmed shapes: `getAuth`, `onAuthStateChanged(auth, onNext, onError)`, `useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)`.

### Critical Files
- `lib/auth.ts`
- `lib/userStore.ts`
- `hooks/useUser.ts`
