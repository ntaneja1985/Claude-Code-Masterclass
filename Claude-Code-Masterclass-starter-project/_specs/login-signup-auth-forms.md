# Spec for login-signup-auth-forms

branch: claude/feature/login-signup-auth-forms
figma_component (if used): N/A

## Summary
Add functional authentication forms to the existing `/login` and `/signup` pages, which are currently unstyled shells with just a heading. Each page gets a form with email and password fields, a way to toggle password visibility, and a submit button. There is no backend yet, so submitting a form simply logs the entered values to the console. Users should be able to move easily between the login and signup forms.

## Functional Requirements
- The `/login` page form includes: an email field, a password field, a "hide/show password" toggle icon, and a submit button labeled for logging in.
- The `/signup` page form includes: an email field, a password field, a "hide/show password" toggle icon, and a submit button labeled for signing up.
- The password field masks its input by default (standard password field behavior).
- The "hide/show password" icon toggles the password field between masked and plain text on click, and its appearance reflects the current state (e.g. different icon when shown vs. hidden).
- Submitting either form (via button click or pressing Enter) prevents the default page navigation/reload and logs the entered email and password values to the browser console. No network request or backend call is made.
- Each form provides a clear, easy way to switch to the other form (e.g. a link from the login form to the signup page, and vice versa).
- Both forms follow the existing page structure and shared styling conventions already used across `/login` and `/signup` (e.g. the `page-content`, `center-content`, and `form-title` classes).

## Possible Edge Cases
- Submitting the form with an empty email and/or password field.
- Toggling the password visibility icon multiple times in a row.
- Submitting via the Enter key while focus is in an input field, versus clicking the submit button directly.
- Switching from login to signup (or vice versa) after partially filling in a form — entered values are not expected to carry over.
- Very long email or password input values.

## Acceptance Criteria
- Visiting `/login` shows an email field, a password field with a visibility toggle, and a submit button.
- Visiting `/signup` shows an email field, a password field with a visibility toggle, and a submit button.
- Clicking the visibility toggle switches the password field between masked and visible text, and the icon updates to match.
- Submitting either form does not reload the page, and logs the entered email and password to the console.
- A link or control is present on each form that navigates to the other form's page.
- The forms are visually consistent with the rest of the app's existing styling conventions.

## Open Questions
- Should any client-side validation (e.g. required fields, basic email format) be enforced before allowing submission, or should submission always proceed and simply log whatever was entered? Light validation
- Should the password toggle and form fields be built as shared/reusable components between the login and signup forms, given they need very similar fields? Yes
- Should the console log include both field values in plain text, or should the password be masked/omitted from the logged output for safety? Include all values

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- Each form renders its email field, password field, visibility toggle, and submit button.
- Toggling the password visibility control switches the password input's masking state.
- Submitting a form calls console logging with the entered values and does not trigger a page navigation.
- The link/control to switch between the login and signup forms is present and points to the correct page.
