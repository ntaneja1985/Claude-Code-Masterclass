# Spec for login-form-functionality

branch: claude/feature/login-form-functionality
figma_component (if used): none

## Summary
Wire the existing login form (`AuthForm` with `mode="login"`, used on `app/(public)/login/`) to real Firebase Authentication using the Firebase Web SDK. On submitting valid credentials that match an existing Firebase Auth user, the user is signed in and shown a success message on the same page. No redirect to another route happens as part of this feature.

## Functional Requirements
- On login form submission (in `AuthForm` when `mode="login"`), after existing client-side validation passes, sign the user in with the submitted email and password using the Firebase Web SDK's client-side auth sign-in method against the app's existing Firebase Auth instance (`lib/auth.ts`).
- On successful sign-in, display a clear success message on the login page/form indicating the user is now logged in.
- The user is not redirected to any other route after a successful login; they remain on `/login` with the success message shown.
- The app's existing global auth-state mechanism (`useUser`/`lib/userStore.ts`) reflects the newly signed-in user as soon as Firebase reports the state change, consistent with how it already behaves for other auth state changes.
- If sign-in fails (e.g. wrong password, no account with that email, network failure), show a clear error message on the form instead of the success message, consistent with the form's existing client-side validation/error display pattern.
- The signup form and its behavior are unaffected by this change — only `mode="login"` submission behavior is being wired up.

## Figma Design Reference (only if referenced)
- Not applicable — no new UI is being designed; this wires the existing login form UI to real backend behavior and adds a success message using existing styling conventions.

## Possible Edge Cases
- Submitting correct credentials for an existing user — success message shown, no redirect.
- Submitting an email with no matching account, or a wrong password for an existing account — an error message is shown, not the success message.
- Submitting while a previous sign-in attempt for the same form is still in flight (e.g. double-click on submit) — should not trigger duplicate sign-in calls or show conflicting messages.
- Network failure or Firebase misconfiguration during sign-in — surfaced as an error rather than crashing or failing silently.
- User successfully logs in, then edits the email/password fields again without resubmitting — the success message should not misleadingly persist as if still valid (define whether it clears on input change).
- Submitting the form again after a successful login (e.g. user already signed in) — define expected behavior rather than leaving it undefined.

## Acceptance Criteria
- Submitting the login form with an email/password matching an existing Firebase Auth user signs the user in via the Firebase Web SDK.
- After a successful sign-in, a success message is visibly displayed on the login page.
- No navigation/redirect occurs after a successful login; the user stays on `/login`.
- The app's global auth state (as exposed via `useUser`) reflects the signed-in user after successful login.
- Submitting the login form with incorrect or non-existent credentials shows an error message instead of the success message, and does not sign the user in.
- The signup form's existing behavior is unchanged.

## Open Questions
- Should the success message be transient (e.g. auto-dismiss after a few seconds) or remain visible until the user navigates away or submits again?
- What exact wording should the success message use (e.g. "You're logged in!")?
- Should the form fields (email/password) be cleared after a successful login, or left populated?
- Should re-submitting the form while already signed in from a prior successful submission be prevented (e.g. disable the submit button), or simply re-run sign-in?

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- Submitting the login form with valid credentials calls the Firebase Auth sign-in method with the submitted email/password.
- On successful sign-in, a success message is rendered on the page.
- On successful sign-in, no navigation/redirect is triggered.
- Submitting the login form with credentials that cause Firebase Auth to reject sign-in (mocked failure) displays an error message and not the success message.
