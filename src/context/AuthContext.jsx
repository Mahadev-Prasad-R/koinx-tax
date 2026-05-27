// ─── AuthContext ──────────────────────────────────────────────
// Manages Firebase authentication state globally.
//
// WHAT IT PROVIDES:
//   user          → Firebase user object (null if not logged in)
//   loading       → true while Firebase checks auth state on app load
//   login()       → signs user in
//   signup()      → creates new account
//   logout()      → signs user out
//   resetPwd()    → sends password reset email
//
// WHY CONTEXT:
//   Without context, every component that needs to know if the user
//   is logged in would have to receive it as a prop. Context makes
//   it available anywhere in the tree with zero prop-drilling.

import { createContext, useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { logIn, logOut, signUp, resetPassword, subscribeToAuthState } from '../services/authService'

// Step 1: Create the context with a default value of null
// (consumed via the useAuth hook — components never use this directly)
export const AuthContext = createContext(null)

// Step 2: Build the Provider component
export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true) // true on first load

  // ── Listen to Firebase auth state ──────────────────────────
  // onAuthStateChanged fires automatically whenever:
  //   - User logs in
  //   - User logs out
  //   - Page refreshes (Firebase restores session from localStorage)
  useEffect(() => {
    const unsubscribe = subscribeToAuthState((firebaseUser) => {
      setUser(firebaseUser)
      setLoading(false)
    })
    // Cleanup: unsubscribe when AuthProvider unmounts
    return () => unsubscribe()
  }, [])

  // ── Auth Actions ────────────────────────────────────────────
  const login = useCallback(async (credentials) => {
    const toastId = toast.loading('Signing you in...')
    try {
      const user = await logIn(credentials)
      toast.success(`Welcome back, ${user.displayName || 'there'}!`, { id: toastId })
      return user
    } catch (err) {
      toast.error(getAuthErrorMessage(err.code), { id: toastId })
      throw err
    }
  }, [])

  const signup = useCallback(async (credentials) => {
    const toastId = toast.loading('Creating your account...')
    try {
      const user = await signUp(credentials)
      toast.success('Account created! Welcome to KoinX! 🎉', { id: toastId })
      return user
    } catch (err) {
      toast.error(getAuthErrorMessage(err.code), { id: toastId })
      throw err
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await logOut()
      toast.success('Signed out successfully.')
    } catch (err) {
      toast.error('Failed to sign out. Try again.')
      throw err
    }
  }, [])

  const resetPwd = useCallback(async (email) => {
    const toastId = toast.loading('Sending reset email...')
    try {
      await resetPassword(email)
      toast.success('Password reset email sent! Check your inbox.', { id: toastId })
    } catch (err) {
      toast.error(getAuthErrorMessage(err.code), { id: toastId })
      throw err
    }
  }, [])

  // ── Context Value ────────────────────────────────────────────
  // Memoize or keep stable — these functions are already memoized via useCallback
  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    resetPwd,
    isAuthenticated: !!user,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// ─── Firebase Error Code → Human-readable Message ────────────
const getAuthErrorMessage = (code) => {
  const messages = {
    'auth/user-not-found':       'No account found with this email.',
    'auth/wrong-password':       'Incorrect password. Please try again.',
    'auth/email-already-in-use': 'An account already exists with this email.',
    'auth/weak-password':        'Password must be at least 6 characters.',
    'auth/invalid-email':        'Please enter a valid email address.',
    'auth/too-many-requests':    'Too many attempts. Please try again later.',
    'auth/network-request-failed': 'Network error. Check your internet connection.',
    'auth/invalid-credential':   'Invalid email or password.',
  }
  return messages[code] || 'Something went wrong. Please try again.'
}
