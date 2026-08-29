import { useSyncExternalStore } from "react"
import { subscribe, getSnapshot, getServerSnapshot, type UserState } from "@/lib/userStore"

export default function useUser(): UserState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
