"use client"

import { useState, type FormEvent } from "react"
import { Eye, EyeOff } from "lucide-react"
import Link from "next/link"
import styles from "./AuthForm.module.css"

interface AuthFormProps {
  mode: "login" | "signup"
}

interface FormErrors {
  email?: string
  password?: string
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const copy = {
  login: {
    title: "Log in to Your Account",
    submitLabel: "Log In",
    switchPrompt: "Don't have an account?",
    switchLinkLabel: "Sign up",
    switchHref: "/signup",
  },
  signup: {
    title: "Signup for an Account",
    submitLabel: "Sign Up",
    switchPrompt: "Already have an account?",
    switchLinkLabel: "Log in",
    switchHref: "/login",
  },
}

function validate(email: string, password: string): FormErrors {
  const errors: FormErrors = {}

  if (!email.trim()) {
    errors.email = "Email is required"
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = "Enter a valid email address"
  }

  if (!password) {
    errors.password = "Password is required"
  }

  return errors
}

export default function AuthForm({ mode }: AuthFormProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})

  const modeCopy = copy[mode]

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const nextErrors = validate(email, password)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    console.log(`${modeCopy.submitLabel} form submitted:`, { email, password })
  }

  return (
    <>
      <h2 className="form-title">{modeCopy.title}</h2>

      <form noValidate onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label htmlFor="email" className={styles.label}>Email</label>
          <input
            id="email"
            type="email"
            className={styles.input}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setErrors((prev) => ({ ...prev, email: undefined }))
            }}
          />
          {errors.email && <p className={styles.error}>{errors.email}</p>}
        </div>

        <div className={styles.field}>
          <label htmlFor="password" className={styles.label}>Password</label>
          <div className={styles.passwordField}>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              className={styles.input}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setErrors((prev) => ({ ...prev, password: undefined }))
              }}
            />
            <button
              type="button"
              className={styles.toggleButton}
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className={styles.error}>{errors.password}</p>}
        </div>

        <button type="submit" className={`btn ${styles.submitBtn}`}>
          {modeCopy.submitLabel}
        </button>
      </form>

      <p className={styles.switchLink}>
        {modeCopy.switchPrompt} <Link href={modeCopy.switchHref}>{modeCopy.switchLinkLabel}</Link>
      </p>
    </>
  )
}
