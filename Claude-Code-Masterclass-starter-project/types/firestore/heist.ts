import { FieldValue, Timestamp } from "firebase/firestore"

export type HeistFinalStatus = "success" | "failure" | null

// Document — what you read from Firestore (after conversion)
export interface Heist {
  id: string
  createdAt: Date

  title: string
  description: string
  createdBy: string
  createdByCodename: string
  assignedTo: string
  assignedToCodename: string
  deadline: Date
  finalStatus: HeistFinalStatus
}

// Create Input — what you pass to addDoc
export interface CreateHeistInput {
  createdAt: FieldValue // serverTimestamp()

  title: string
  description: string
  createdBy: string
  createdByCodename: string
  assignedTo: string
  assignedToCodename: string
  deadline: Timestamp // computed client-side as 48 hours from creation
  finalStatus: null
}

// Update Input — partial fields for updateDoc (no createdAt)
export interface UpdateHeistInput {
  title?: string
  description?: string
  assignedTo?: string
  assignedToCodename?: string
  deadline?: Timestamp
  finalStatus?: HeistFinalStatus
}
