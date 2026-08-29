import { render, screen, act } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"

type AuthCallback = (user: { uid: string; email: string | null } | null) => void

const authState = vi.hoisted(() => ({ capturedCallback: undefined as AuthCallback | undefined }))

vi.mock("firebase/auth", () => ({
  getAuth: vi.fn(() => ({})),
  onAuthStateChanged: vi.fn((_auth, callback: AuthCallback) => {
    authState.capturedCallback = callback
    return vi.fn()
  })
}))

// component imports
import useUser from "@/hooks/useUser"

function UserProbe() {
  const { user, isLoading } = useUser()

  if (isLoading) return <div>loading</div>
  if (!user) return <div>signed-out</div>
  return <div>signed-in as {user.email}</div>
}

describe("useUser", () => {
  it("reflects auth state changes from the shared listener", () => {
    render(<UserProbe />)

    expect(screen.getByText("loading")).toBeInTheDocument()

    act(() => {
      authState.capturedCallback?.(null)
    })
    expect(screen.getByText("signed-out")).toBeInTheDocument()

    act(() => {
      authState.capturedCallback?.({ uid: "abc123", email: "user@example.com" })
    })
    expect(screen.getByText("signed-in as user@example.com")).toBeInTheDocument()
  })
})
