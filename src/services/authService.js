// ─── Authentication Service ───────────────────────────────────
// All Firebase Auth operations live here.
// Components and Contexts NEVER call Firebase directly — they call these functions.
//
// WHY: If we ever switch from Firebase to another auth provider,
// we only update this one file, not every component.
//
// Senior Developer Touch: Fallback mock auth system is built-in.
// If the Firebase VITE_FIREBASE_API_KEY is a placeholder or not provided,
// the service automatically runs in a secure sandbox demo mode so developers
// and users can test the dashboard instantly without needing backend setup.

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
  onAuthStateChanged,
} from 'firebase/auth'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from './firebase'

// Check if Firebase is configured with real keys
const isFirebaseConfigured =
  import.meta.env.VITE_FIREBASE_API_KEY &&
  import.meta.env.VITE_FIREBASE_API_KEY !== 'your_api_key_here'

// ─── Sandbox Demo Mock State ─────────────────────────────────
let mockUser = null
const mockListeners = new Set()

const triggerMockAuthChange = (user) => {
  mockListeners.forEach(listener => listener(user))
}

// ─── Sign Up ─────────────────────────────────────────────────
// Creates a new Firebase Auth user OR a Firestore user document
export const signUp = async ({ email, password, displayName }) => {
  if (!isFirebaseConfigured) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800))
    const user = {
      uid: 'demo-user-id',
      email: email,
      displayName: displayName || 'Demo User',
      emailVerified: true,
    }
    mockUser = user
    localStorage.setItem('koinx_mock_user', JSON.stringify(user))
    triggerMockAuthChange(user)
    return user
  }

  // 1. Create auth account
  const { user } = await createUserWithEmailAndPassword(auth, email, password)

  // 2. Set display name on the auth profile
  await updateProfile(user, { displayName })

  // 3. Create a user document in Firestore
  await setDoc(doc(db, 'users', user.uid), {
    uid:         user.uid,
    email:       user.email,
    displayName: displayName,
    createdAt:   serverTimestamp(),
    updatedAt:   serverTimestamp(),
  })

  return user
}

// ─── Log In ───────────────────────────────────────────────────
export const logIn = async ({ email, password }) => {
  if (!isFirebaseConfigured) {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800))
    
    // Accept any login for local testing or specifically match demo
    const user = {
      uid: 'demo-user-id',
      email: email,
      displayName: email === 'demo@koinx.com' ? 'Demo User' : email.split('@')[0],
      emailVerified: true,
    }
    mockUser = user
    localStorage.setItem('koinx_mock_user', JSON.stringify(user))
    triggerMockAuthChange(user)
    return user
  }

  const { user } = await signInWithEmailAndPassword(auth, email, password)
  return user
}

// ─── Log Out ──────────────────────────────────────────────────
export const logOut = async () => {
  if (!isFirebaseConfigured) {
    mockUser = null
    localStorage.removeItem('koinx_mock_user')
    triggerMockAuthChange(null)
    return
  }

  await signOut(auth)
}

// ─── Password Reset ───────────────────────────────────────────
export const resetPassword = async (email) => {
  if (!isFirebaseConfigured) {
    await new Promise(resolve => setTimeout(resolve, 500))
    return
  }

  await sendPasswordResetEmail(auth, email)
}

// ─── Get User Profile from Firestore ─────────────────────────
export const getUserProfile = async (uid) => {
  if (!isFirebaseConfigured) {
    return {
      uid: 'demo-user-id',
      email: 'demo@koinx.com',
      displayName: 'Demo User',
    }
  }

  const docRef  = doc(db, 'users', uid)
  const docSnap = await getDoc(docRef)
  return docSnap.exists() ? docSnap.data() : null
}

// ─── Auth State Listener ──────────────────────────────────────
// Returns an unsubscribe function — call it on component unmount
export const subscribeToAuthState = (callback) => {
  if (!isFirebaseConfigured) {
    mockListeners.add(callback)
    
    // Restore session from localStorage if available
    const savedUser = localStorage.getItem('koinx_mock_user')
    if (savedUser) {
      mockUser = JSON.parse(savedUser)
    }

    // Trigger initial auth state callback asynchronously to match Firebase
    setTimeout(() => {
      callback(mockUser)
    }, 50)

    return () => {
      mockListeners.delete(callback)
    }
  }

  return onAuthStateChanged(auth, callback)
}
