import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, it, expect, vi, afterEach } from "vitest"

// component imports
import AuthForm from "@/components/AuthForm"

afterEach(() => {
  vi.restoreAllMocks()
})

describe("AuthForm", () => {
  it("renders the login form fields", () => {
    render(<AuthForm mode="login" />)

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /show password/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /log in/i })).toBeInTheDocument()
  })

  it("renders the signup form fields", () => {
    render(<AuthForm mode="signup" />)

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /show password/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /sign up/i })).toBeInTheDocument()
  })

  it("toggles the password field visibility", async () => {
    const user = userEvent.setup()
    render(<AuthForm mode="login" />)

    const passwordInput = screen.getByLabelText(/^password$/i)
    expect(passwordInput).toHaveAttribute("type", "password")

    await user.click(screen.getByRole("button", { name: /show password/i }))
    expect(passwordInput).toHaveAttribute("type", "text")

    await user.click(screen.getByRole("button", { name: /hide password/i }))
    expect(passwordInput).toHaveAttribute("type", "password")
  })

  it("logs the submitted values when the form is valid", async () => {
    const user = userEvent.setup()
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {})
    render(<AuthForm mode="login" />)

    await user.type(screen.getByLabelText(/email/i), "jane@example.com")
    await user.type(screen.getByLabelText(/^password$/i), "hunter2")
    await user.click(screen.getByRole("button", { name: /log in/i }))

    expect(logSpy).toHaveBeenCalledWith(
      "Log In form submitted:",
      { email: "jane@example.com", password: "hunter2" }
    )
  })

  it("shows a validation error and does not log when fields are empty", async () => {
    const user = userEvent.setup()
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {})
    render(<AuthForm mode="login" />)

    await user.click(screen.getByRole("button", { name: /log in/i }))

    expect(screen.getByText(/email is required/i)).toBeInTheDocument()
    expect(logSpy).not.toHaveBeenCalled()
  })

  it("links to the other form based on mode", () => {
    const { rerender } = render(<AuthForm mode="login" />)
    expect(screen.getByRole("link", { name: /sign up/i })).toHaveAttribute("href", "/signup")

    rerender(<AuthForm mode="signup" />)
    expect(screen.getByRole("link", { name: /log in/i })).toHaveAttribute("href", "/login")
  })
})
