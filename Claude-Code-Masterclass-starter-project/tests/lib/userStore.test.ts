import { describe, it, expect, vi, beforeEach } from "vitest"

type AuthCallback = (user: { uid: string; email: string | null } | null) => void

const authState = vi.hoisted(() => ({ capturedCallback: undefined as AuthCallback | undefined }))
const onAuthStateChanged = vi.fn((_auth, callback: AuthCallback) => {
  authState.capturedCallback = callback
  return vi.fn()
})

vi.mock("firebase/auth", () => ({
  getAuth: vi.fn(() => ({})),
  onAuthStateChanged: (...args: Parameters<typeof onAuthStateChanged>) => onAuthStateChanged(...args)
}))

describe("userStore", () => {
  beforeEach(() => {
    vi.resetModules()
    onAuthStateChanged.mockClear()
    authState.capturedCallback = undefined
  })

  it("starts with isLoading true and no user", async () => {
    const { getSnapshot } = await import("@/lib/userStore")

    expect(getSnapshot()).toEqual({ user: null, isLoading: true })
  })

  it("reflects signed-out state after the listener reports no user", async () => {
    const { getSnapshot } = await import("@/lib/userStore")

    authState.capturedCallback?.(null)

    expect(getSnapshot()).toEqual({ user: null, isLoading: false })
  })

  it("reflects signed-in state after the listener reports a user", async () => {
    const { getSnapshot } = await import("@/lib/userStore")

    authState.capturedCallback?.({ uid: "abc123", email: "user@example.com" })

    expect(getSnapshot()).toEqual({
      user: { uid: "abc123", email: "user@example.com" },
      isLoading: false
    })
  })

  it("registers only a single onAuthStateChanged listener regardless of subscribers", async () => {
    const { subscribe } = await import("@/lib/userStore")

    subscribe(() => {})
    subscribe(() => {})

    expect(onAuthStateChanged).toHaveBeenCalledTimes(1)
  })
})
