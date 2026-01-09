import { initializeApp, type FirebaseApp, getApps } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage"

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

const isValidConfig = !!(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.appId
)

if (!isValidConfig) {
  console.error(
    "[v0] Firebase configuration is incomplete. Please ensure all env vars are set:\n" +
      "- NEXT_PUBLIC_FIREBASE_API_KEY\n" +
      "- NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN\n" +
      "- NEXT_PUBLIC_FIREBASE_PROJECT_ID\n" +
      "- NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET\n" +
      "- NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID\n" +
      "- NEXT_PUBLIC_FIREBASE_APP_ID",
  )
}

let app: FirebaseApp | null = null
let initialized = false

try {
  const existingApps = getApps()
  if (existingApps.length === 0) {
    app = initializeApp(firebaseConfig)
    console.log("[v0] Firebase initialized successfully")
  } else {
    app = existingApps[0]
    console.log("[v0] Using existing Firebase app")
  }
  initialized = isValidConfig
} catch (error) {
  console.error("[v0] Firebase initialization error:", error)
}

export const auth = app ? getAuth(app) : (null as any)
export const db = app ? getFirestore(app) : (null as any)
export const storage = app ? getStorage(app) : (null as any)
export const isFirebaseInitialized = initialized && app !== null
export const getFirebaseApp = () => app
