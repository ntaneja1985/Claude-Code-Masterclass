import { onAuthStateChanged, type User } from "firebase/auth"
import { firebaseAuth } from "./auth"

export type AppUser = { uid: string; email: string | null }
export type UserState = { user: AppUser | null; isLoading: boolean }

function toAppUser(firebaseUser: User): AppUser {
  return { uid: firebaseUser.uid, email: firebaseUser.email }
}

let currentState: UserState = { user: null, isLoading: true }
const listeners = new Set<() => void>()

function setState(next: UserState) {
  currentState = next
  for (const listener of listeners) listener()
}

onAuthStateChanged(
  firebaseAuth,
  (firebaseUser) => {
    setState({ user: firebaseUser ? toAppUser(firebaseUser) : null, isLoading: false })
  },
  () => {
    setState({ user: null, isLoading: false })
  }
)

export function subscribe(callback: () => void): () => void {
  listeners.add(callback)
  return () => listeners.delete(callback)
}

export function getSnapshot(): UserState {
  return currentState
}

const serverSnapshot: UserState = { user: null, isLoading: true }

export function getServerSnapshot(): UserState {
  return serverSnapshot
}
