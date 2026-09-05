# Spec for firebase-auth-signup-codename

branch: claude/feature/firebase-auth-signup-codename
figma_component (if used): none

## Summary
Wire the existing signup form (used via `AuthForm` in `app/(public)/signup/`) to real Firebase Authentication using the Firebase Web SDK only (no Admin SDK, no server-side/Cloud Functions logic). On successful account creation, the new user is assigned a randomly generated `displayName` built by combining one word from each of three distinct word lists into a single PascalCase string (a "codename"). A corresponding document is also created in a Firestore `users` collection, storing the user's id and the same generated codename — explicitly excluding the user's email or any other PII from that document.

## Functional Requirements
- On signup form submission (in `AuthForm` when `mode="signup"`), create a new Firebase Authentication user with the submitted email and password using the Firebase Web SDK's client-side auth methods.
- On successful account creation, generate a random codename by selecting one word from each of three separate, distinct word lists (three word lists, each containing multiple unique word options) and concatenating the three chosen words together with no separator, each word capitalized (PascalCase), e.g. `SwiftCrimsonFalcon`-style output.
- Set the newly created user's Firebase Auth `displayName` to this generated codename.
- Create a document in a Firestore `users` collection for the new user containing exactly two fields: the user's id (uid) and the generated codename (stored under a field named `codename`). The document must not include the user's email address or any other personally identifying field.
- The three word lists must each contain enough unique words that regenerating a codename has a reasonably low chance of collision, though exact collision handling (e.g. retry-on-duplicate) is left as an open question below.
- Use only the Firebase Web SDK (`firebase/auth`, `firebase/firestore` client APIs) for all of this — no Firebase Admin SDK, no server actions/API routes calling privileged Firebase APIs.
- Reuse the existing Firebase app/config initialization already present in the codebase (the app's Firebase setup) rather than creating a second Firebase app instance.
- Reorganize the existing flat `lib/firebase.ts` (exports `firebaseApp`) and `lib/auth.ts` (exports `firebaseAuth`) into a `lib/firebase/` folder (e.g. `lib/firebase/config.ts`), updating all existing imports across the codebase to the new paths.
- Surface a clear error state on the signup form when account creation fails (e.g. email already in use, weak password, network failure), consistent with the form's existing client-side validation/error display pattern.
- After successful signup (auth account created, displayName set, Firestore user document created), the user should end up in a signed-in state (consistent with the app's existing global auth-state listener) — no separate manual login step required.

## Figma Design Reference (only if referenced)
- Not applicable — no new UI is being designed; this wires existing signup form UI to real backend behavior.

## Possible Edge Cases
- Signup fails partway through: the Firebase Auth account is created successfully, but setting `displayName` or writing the Firestore `users` document fails (e.g. network drop, Firestore rules rejection) — define what state the user/app is left in and whether this is retried, surfaced as an error, or left inconsistent.
- The submitted email is already registered — Firebase Auth's own "email already in use" error should be shown to the user rather than crashing or silently failing.
- Weak or invalid password per Firebase Auth's password policy — surfaced as a form error.
- Random codename generation happens to picks words that, once combined, are already in use by another existing user (`users` collection) — decide whether uniqueness is enforced/checked, or duplicates are acceptable since `codename` is not used as a unique identifier (uid is).
- User double-submits the signup form (e.g. double-click) — should not create two accounts or two Firestore documents for one signup action.
- Firestore write to the `users` collection happens while the app's Firestore security rules do not yet permit it (the project's current rules are in test mode) — confirm the write will succeed under current rules, or flag if rules need updating as part of this feature.
- The generated PascalCase codename collides with reserved words, contains no separators that could make two words visually run together ambiguously, or produces awkward capitalization if a word list entry isn't a single clean word.

## Acceptance Criteria
- Submitting the signup form with a valid, unused email and a password meeting Firebase's requirements creates a new Firebase Authentication user.
- The created user's `displayName` is a PascalCase string composed of exactly one word from each of three distinct word lists, concatenated with no separator.
- A document exists in the Firestore `users` collection for the new user, containing the user's id and a `codename` field equal to the generated displayName, and containing no email field or other PII.
- The signup flow uses only Firebase Web SDK client-side calls — no Admin SDK or privileged server-side Firebase code is introduced.
- Firebase configuration used is the app's existing Firebase setup — no duplicate/second Firebase app initialization is introduced.
- Firebase setup lives under `lib/firebase/` (e.g. `lib/firebase/config.ts`) instead of the previous flat `lib/firebase.ts`/`lib/auth.ts` files, with all existing imports updated accordingly.
- Invalid or failed signup attempts (duplicate email, weak password, network error) show an appropriate error to the user on the signup form instead of crashing or failing silently.
- After a successful signup, the app reflects the user as signed in (per the app's existing auth-state mechanism), without requiring the user to separately log in.

## Open Questions
- What are the three word lists' themes/content (e.g. adjectives, colors, animals, nouns) — does the user have specific word lists in mind, or should they be chosen/curated as part of implementation?
- If setting `displayName` or writing the Firestore `users` document fails after the Auth account was already created, what should happen — retry, roll back (delete the just-created Auth user), or leave the account created without a codename/document and let the user proceed?
- Should codename uniqueness across the `users` collection be enforced (e.g. checked before writing, retried on collision), or is a duplicate codename across two different users acceptable since it's not used as an identifier?
- Should the Firestore `users` collection document be keyed by the user's uid as the document ID, or store the uid as a field in an auto-generated document?
- Does the current Firestore security rules setup (currently in test-mode, open read/write, time-limited) need any changes to support this write, or is that explicitly out of scope for this spec?

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- Submitting the signup form with valid credentials calls Firebase Auth's account-creation method with the submitted email/password.
- On successful account creation, a codename is generated that is a concatenation of exactly one word from each of the three word lists, correctly PascalCased.
- On successful account creation, the generated codename is set as the user's `displayName` and written to a Firestore `users` document alongside the user's id, with no email field present in that document.
- Signup form displays an appropriate error message when Firebase Auth account creation fails (e.g. mocked "email already in use" error).
