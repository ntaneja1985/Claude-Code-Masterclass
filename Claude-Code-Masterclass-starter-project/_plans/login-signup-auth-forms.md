# Plan: Login/Signup Authentication Forms

## Context
`/login` and `/signup` are currently unstyled shells — each just renders a heading with no form. Per `_specs/login-signup-auth-forms.md`, we need working authentication forms (email + password fields, a password visibility toggle, a submit button, light validation, and a link to switch between the two forms) that only `console.log` the submitted values for now — there's no backend yet. The spec's open questions are resolved: fields should be shared/reusable between the two forms, validation should be light, and the console log should include all field values in plain text.

Branch `claude/feature/login-signup-auth-forms` is already checked out.

## Architecture

One shared `AuthForm` component parameterized by `mode: "login" | "signup"`, used by both pages — not two separate components. Every piece of markup/behavior (fields, toggle, validation, submit shape, switch-link mechanism) is identical between login and signup; only four copy strings differ (heading, submit label, switch-link prompt, switch-link href). A `mode`-keyed copy lookup captures that difference with no duplicated logic, directly matching "shared/reusable" from the spec.

This also naturally fixes two pre-existing shell bugs while touching those files anyway:
- `app/(public)/login/page.tsx`'s function is currently misnamed `SignupPage` (copy-paste artifact) — rename to `LoginPage`.
- Heading levels are currently inconsistent (`h3` on login, `h2` on signup) — both will render the same `h2` via the shared component.

## Files to create

**`components/AuthForm/AuthForm.tsx`** (new, `"use client"` — uses hooks/handlers)
- `interface AuthFormProps { mode: "login" | "signup" }` (matches `Avatar.tsx`'s `AvatarProps` convention)
- Imports: `useState` from `react`, `Eye`/`EyeOff` from `lucide-react`, `Link` from `next/link`, `styles` from `./AuthForm.module.css`
- Module-level `copy` object keyed by `mode` → `{ title, submitLabel, switchPrompt, switchLinkLabel, switchHref }` (preserve existing shell copy: "Log in to Your Account" / "Signup for an Account")
- Module-level `validate(email, password)` → `{ email?: string; password?: string }`: email required + basic regex format check (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`); password required only. This is deliberately light — no length/complexity rules.
- State: `email`, `password` (controlled inputs), `showPassword` (default `false`), `errors: { email?, password? }`
- Renders: `<h2 className="form-title">{copy.title}</h2>`, a `<form noValidate onSubmit={handleSubmit}>` with an email field, a password field (input + toggle button + inline error), a submit `<button type="submit" className={`btn ${styles.submitBtn}`}>`, and below the form a switch-link paragraph using `<Link href={copy.switchHref}>`.
  - `noValidate` is important: without it, native browser email validation can swallow the submit event before our handler runs.
- `handleSubmit`: `e.preventDefault()` → `validate(...)` → if errors, `setErrors(...)` and stop (no log); else clear errors and `console.log("<submitLabel> form submitted:", { email, password })`.
- Password toggle: `type="button"` (critical, so it doesn't submit the form), icon `Eye` when masked / `EyeOff` when visible, `aria-label` "Show password" / "Hide password" to match.
- Each field's `onChange` also clears that field's existing error.

**`components/AuthForm/AuthForm.module.css`** (new) — starts with `@reference "../../app/globals.css";`, classes:
- `.form` → `flex flex-col gap-4 mt-6`
- `.field` → `flex flex-col gap-1`
- `.label` → `text-sm font-medium text-heading`
- `.input` → `bg-lighter border border-light rounded-md px-3 py-2 text-heading focus:outline-none focus:ring-2 focus:ring-primary`
- `.passwordField` → `relative flex items-center`; nested `.passwordField .input` → `w-full pr-10` (room for the icon)
- `.toggleButton` → `absolute right-2 flex items-center justify-center text-body hover:text-heading`
- `.error` → `text-error text-sm` (first real use of the existing-but-unused `--color-error` token)
- `.submitBtn` → `w-full text-center mt-2` (combined with the shared global `.btn` class, same pattern as `Navbar.tsx`'s `className="btn"`)
- `.switchLink` → `text-center text-sm text-body mt-4`; nested `.switchLink a` → `text-primary hover:underline`

**`components/AuthForm/index.ts`** (new) — `export { default } from "./AuthForm"` (barrel, matching `Navbar`/`Avatar`)

**`tests/components/AuthForm.test.tsx`** (new) — mirrors `Navbar.test.tsx`/`Avatar.test.tsx` style (`describe`/`it`, `render`/`screen`, `// component imports` comment, no semicolons), using `@testing-library/user-event` (already a devDependency) and `vi.spyOn(console, "log")`. Cases:
1. `mode="login"` renders email field, password field, visibility toggle, and submit button.
2. `mode="signup"` renders the same four controls.
3. Clicking the toggle switches the password input's type from `password` → `text` → back.
4. Submitting with valid values calls `console.log` with the entered email/password and doesn't throw.
5. Submitting with empty fields shows a validation error and does **not** call `console.log`.
6. The switch link points to `/signup` in login mode and `/login` in signup mode.

## Files to modify

**`app/(public)/login/page.tsx`** — rename `SignupPage` → `LoginPage`, remove the inline `<h3 className="form-title">`, import `AuthForm` from `@/components/AuthForm`, render `<AuthForm mode="login" />` inside the existing `center-content`/`page-content` wrapper divs (unchanged).

**`app/(public)/signup/page.tsx`** — remove the inline `<h2 className="form-title">`, import `AuthForm`, render `<AuthForm mode="signup" />` inside the existing wrapper divs. Function name is already correct.

No changes needed to `app/globals.css`, `vitest.config.mts`, or `vitest.setup.ts`.

## Verification

**Manual:**
1. `npm run dev`, open `/login` — confirm email field, masked password field with toggle icon, and submit button render under "Log in to Your Account".
2. Type into both fields, click the eye icon to reveal/re-mask the password.
3. Submit with values filled in — confirm no page reload and the console logs the entered email/password in plain text.
4. Submit with empty fields — confirm inline red error text appears and nothing logs.
5. Click the switch link to `/signup`, confirm the form re-renders with signup copy, repeat 2-4, and confirm its link back to `/login` works.

**Automated:** `npm test` (or `npx vitest run`) — confirm the new `AuthForm.test.tsx` suite passes alongside existing `Navbar.test.tsx`/`Avatar.test.tsx`.
