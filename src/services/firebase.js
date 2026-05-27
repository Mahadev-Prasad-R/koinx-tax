// ─── Firebase Configuration & Initialization ─────────────────
// This file is the ONLY place we interact with Firebase directly.
// All other files use authService.js or portfolioService.js — never this file.
//
// WHY: Centralizing Firebase init prevents multiple app instances
// and makes it easy to swap Firebase for another backend later.

import { initializeApp } from 'firebase/app'
import { getAuth }       from 'firebase/auth'
import { getFirestore }  from 'firebase/firestore'

// All values come from .env — NEVER hardcode Firebase keys
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
}

// Initialize Firebase app (singleton)
const app = initializeApp(firebaseConfig)

// Export the services we need — import these in service files
export const auth = getAuth(app)
export const db   = getFirestore(app)

export default app
