// ─── AppRouter ────────────────────────────────────────────────
// Defines all application routes in one place.
//
// ROUTE STRUCTURE:
//   Public routes  → /login, /signup  (accessible without login)
//   Private routes → /dashboard, /holdings, /harvest (require login)
//   Redirect rules → / → /dashboard, unknown → /dashboard
//
// WHY NESTED ROUTES:
//   All private routes are children of <PrivateRoute>.
//   This means PrivateRoute wraps them and handles auth checking
//   in one place — not duplicated in every page component.

import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '../constants/routes'
import PrivateRoute from './PrivateRoute'
import AppLayout from '../components/layout/AppLayout'

// Pages — lazy imports would go here for code splitting (added later)
import LoginPage    from '../pages/LoginPage'
import SignupPage   from '../pages/SignupPage'
import DashboardPage from '../pages/DashboardPage'
import HoldingsPage  from '../pages/HoldingsPage'

const AppRouter = () => {
  return (
    <Routes>
      {/* ── Public Routes ─────────────────────────────────── */}
      <Route path={ROUTES.LOGIN}  element={<LoginPage />} />
      <Route path={ROUTES.SIGNUP} element={<SignupPage />} />

      {/* ── Private Routes (wrapped by auth guard) ────────── */}
      <Route element={<PrivateRoute />}>
        <Route element={<AppLayout><Outlet /></AppLayout>}>
          <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
          <Route path={ROUTES.HOLDINGS}  element={<HoldingsPage />} />
        </Route>
      </Route>

      {/* ── Redirects ─────────────────────────────────────── */}
      {/* Root → dashboard */}
      <Route path={ROUTES.HOME} element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      {/* Unknown routes → dashboard */}
      <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
    </Routes>
  )
}

export default AppRouter
