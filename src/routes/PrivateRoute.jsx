// ─── PrivateRoute ─────────────────────────────────────────────
// Protects routes that require authentication.
//
// HOW IT WORKS:
//   1. While Firebase is still checking auth state → show loading spinner
//   2. If user IS authenticated → render the protected page
//   3. If user is NOT authenticated → redirect to /login
//
// WHY THIS PATTERN:
//   The `loading` check is critical. Without it, Firebase hasn't
//   finished restoring the session from localStorage yet, so `user`
//   would briefly be null — causing a flash redirect to /login even
//   for logged-in users. The loading state prevents that flicker.

import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { ROUTES } from '../constants/routes'

const PrivateRoute = () => {
  const { user, loading } = useAuth()

  // Still checking auth state — show a full-page spinner
  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          {/* Animated logo pulse */}
          <div className="w-12 h-12 rounded-2xl bg-primary-600 flex items-center justify-center animate-pulse-slow shadow-glow-blue">
            <span className="text-white font-bold text-xl">K</span>
          </div>
          <div className="flex gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary-500 animate-bounce [animation-delay:0ms]" />
            <span className="w-2 h-2 rounded-full bg-primary-500 animate-bounce [animation-delay:150ms]" />
            <span className="w-2 h-2 rounded-full bg-primary-500 animate-bounce [animation-delay:300ms]" />
          </div>
        </div>
      </div>
    )
  }

  // Authenticated → render child routes via <Outlet />
  // Not authenticated → redirect to login, saving intended destination
  return user
    ? <Outlet />
    : <Navigate to={ROUTES.LOGIN} replace />
}

export default PrivateRoute
