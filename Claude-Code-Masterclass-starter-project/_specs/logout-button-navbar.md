# Spec for logout-button-navbar

branch: claude/feature/logout-button-navbar
figma_component (if used): Navbar logout button — https://www.figma.com/design/eLhzuUQZiJXnJqft57oneh/Page-Designs?node-id=57-186&m=dev

## Summary
Add a logout button to the shared `Navbar` component that signs the current user out of Firebase Authentication when clicked. The button is only shown while a user is signed in, and hidden otherwise. No post-logout redirect or navigation is part of this feature — the app's routes remain fully unguarded either way, consistent with the current state of the codebase.

## Functional Requirements
- Add a logout button/link to `components/Navbar/Navbar.tsx`, alongside the existing "Create Heist" link.
- The logout button is visible only when there is a currently signed-in user (i.e. reflect the app's existing reactive auth state, exposed today via `useUser()` from `hooks/useUser.ts`, which returns `{ user: AppUser | null, isLoading: boolean }`).
- The button is hidden while `isLoading` is true and while `user` is `null` (i.e. not signed in yet, or signed-out).
- Clicking the button calls Firebase Auth's client-side sign-out method (`signOut`) using the existing shared `firebaseAuth` instance from `lib/firebase/auth.ts` (or `lib/auth.ts`, if the Firebase reorg from the sibling `firebase-auth-signup-codename` feature has not yet landed on this branch — see Open Questions).
- After a successful sign-out, no explicit navigation/redirect is performed as part of this feature. The app's existing reactive auth-state plumbing (`useUser`/`userStore`) will naturally reflect the signed-out state wherever it's consumed.
- Use only the Firebase Web SDK's client-side `signOut` function — no Admin SDK, no server-side/API route calls.

## Figma Design Reference (only if referenced)
- File: Page Designs (eLhzuUQZiJXnJqft57oneh)
- Component name/node: node-id 57:186 (Navbar logout button)
- Key visual constraints: Design reference could not be retrieved automatically (no edit access to the Figma file via the connected Figma integration). See the Figma link above manually for the button's exact copy, icon (if any), placement, and styling details before implementing.

## Possible Edge Cases
- User clicks logout while a sign-out request is already in flight (double-click) — should not error or produce inconsistent UI state.
- `signOut` fails (e.g. network error) — decide whether this is surfaced to the user at all, or silently retried/ignored, given there's no existing error-display convention in `Navbar`.
- Button visibility must update immediately/reactively when auth state changes elsewhere in the app (e.g. after the existing signup flow signs a user in), without requiring a page reload, since `useUser` is already a reactive subscription.
- Since there's no route protection anywhere in the app yet, a signed-out user can still manually navigate to `/heists` (where `Navbar` renders) after logging out — this is a pre-existing gap and explicitly out of scope per this spec ("no redirects yet").

## Acceptance Criteria
- When a user is signed in, `Navbar` renders a visible logout button.
- When no user is signed in (or auth state is still loading), `Navbar` does not render the logout button.
- Clicking the logout button calls Firebase Auth's `signOut` with the app's existing shared auth instance.
- After clicking logout and the sign-out completing, the button disappears from the Navbar (reactively, without a manual page refresh), reflecting the now-signed-out state.
- No navigation/redirect occurs automatically as a result of logging out.
- No Admin SDK or server-side Firebase code is introduced; only Firebase Web SDK client calls are used.

## Open Questions
- This branch was created before confirming whether the sibling `claude/feature/firebase-auth-signup-codename` work (which reorganizes `lib/firebase.ts`/`lib/auth.ts` into `lib/firebase/`) has been merged — should this feature import `firebaseAuth` from `lib/auth.ts` (current `main`) or `lib/firebase/auth.ts` (pending reorg), or should that be resolved at planning/implementation time based on whichever exists when work starts?
- The Figma design (node 57:186) could not be fetched automatically (no edit access) — should the button be icon-only, text-only, or icon+text, and does it need to match the existing `.btn` class styling used by "Create Heist," or a distinct (e.g. secondary/ghost) style?
- Should a sign-out failure be surfaced to the user in any way (e.g. a toast, inline message), or is silently logging the error to the console sufficient for this iteration?
- Should the button be disabled/show a loading state while the `signOut` call is in flight, to prevent double-clicks, or is this an unnecessary refinement for a single async call that typically resolves near-instantly?

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- `Navbar` renders a logout button when `useUser()` reports a signed-in user.
- `Navbar` does not render a logout button when `useUser()` reports no user (signed-out) or `isLoading: true`.
- Clicking the logout button calls Firebase Auth's `signOut` with the shared auth instance (mocked).
