// ─── useAuth Custom Hook ──────────────────────────────────────
// The ONLY way components should access AuthContext.
//
// WHY A CUSTOM HOOK:
//   1. Provides a clear error if used outside the AuthProvider
//   2. Removes the need to import both useContext and AuthContext everywhere
//   3. Components just write: const { user, login } = useAuth()
//   4. If we ever rename or restructure AuthContext, we update only this hook

import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (context === null) {
    throw new Error(
      'useAuth must be used inside an <AuthProvider>. ' +
      'Make sure AuthProvider wraps your component tree in App.jsx.'
    )
  }

  return context
}
