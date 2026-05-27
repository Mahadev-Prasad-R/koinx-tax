// ─── LoginPage — Full Implementation ─────────────────────────
// Features:
//   ✅ Controlled form with validation
//   ✅ Firebase login via useAuth
//   ✅ Password visibility toggle (via FormInput)
//   ✅ Inline field errors on blur
//   ✅ Loading state on submit button
//   ✅ Forgot password modal
//   ✅ Redirect to dashboard on success
//   ✅ Already-authed users redirected away

import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useAuth }  from '../hooks/useAuth'
import { ROUTES }   from '../constants/routes'
import AuthLayout   from '../components/auth/AuthLayout'
import FormInput    from '../components/auth/FormInput'

// ─── SVG Icons ────────────────────────────────────────────────
const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
)
const LockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
)
const SpinnerIcon = () => (
  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.3"/>
    <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
  </svg>
)

// ─── Validation ────────────────────────────────────────────────
const validate = ({ email, password }) => {
  const errors = {}
  if (!email)                        errors.email = 'Email is required.'
  else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Enter a valid email address.'
  if (!password)                     errors.password = 'Password is required.'
  else if (password.length < 6)      errors.password = 'Password must be at least 6 characters.'
  return errors
}

// ─── Forgot Password Modal ─────────────────────────────────────
const ForgotPasswordModal = ({ onClose, resetPwd }) => {
  const [email, setEmail]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [sent, setSent]         = useState(false)
  const [error, setError]       = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email) { setError('Please enter your email.'); return }
    setLoading(true)
    try {
      await resetPwd(email)
      setSent(true)
    } catch { /* toast shown in context */ }
    finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-950/80 backdrop-blur-sm animate-fade-in">
      <div className="card w-full max-w-sm p-6 animate-slide-up">
        {sent ? (
          <div className="text-center">
            <div className="w-14 h-14 rounded-2xl bg-profit-bg border border-profit/30 flex items-center justify-center mx-auto mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <h3 className="text-white font-bold text-lg mb-2">Email Sent!</h3>
            <p className="text-dark-400 text-sm mb-5">Check your inbox for a password reset link.</p>
            <button onClick={onClose} className="btn-primary w-full">Done</button>
          </div>
        ) : (
          <>
            <h3 className="text-white font-bold text-lg mb-1">Forgot Password?</h3>
            <p className="text-dark-400 text-sm mb-5">Enter your email and we'll send a reset link.</p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <FormInput
                id="reset-email"
                type="email"
                label="Email Address"
                value={email}
                onChange={e => { setEmail(e.target.value); setError('') }}
                placeholder="you@example.com"
                icon={<MailIcon />}
                error={error}
                autoComplete="email"
              />
              <div className="flex gap-3">
                <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={loading} className="btn-primary flex-1">
                  {loading ? <SpinnerIcon /> : 'Send Link'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}

// ─── LoginPage ─────────────────────────────────────────────────
const LoginPage = () => {
  const { login, resetPwd, isAuthenticated, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  const [form, setForm]             = useState({ email: '', password: '' })
  const [errors, setErrors]         = useState({})
  const [touched, setTouched]       = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [showReset, setShowReset]   = useState(false)

  // Redirect already-logged-in users
  if (!authLoading && isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />
  }

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
    // Clear error as user types
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  const handleBlur = (field) => () => {
    setTouched(prev => ({ ...prev, [field]: true }))
    const fieldErrors = validate(form)
    setErrors(prev => ({ ...prev, [field]: fieldErrors[field] || '' }))
  }

  const handleDemoLogin = async () => {
    setSubmitting(true)
    try {
      await login({ email: 'demo@koinx.com', password: 'demo123' })
      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch {
      // Error handled in AuthContext
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const allErrors = validate(form)
    setErrors(allErrors)
    setTouched({ email: true, password: true })
    if (Object.keys(allErrors).length > 0) return

    setSubmitting(true)
    try {
      await login(form)
      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch {
      // Error toast handled in AuthContext
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <AuthLayout
        title="Welcome back"
        subtitle="Sign in to your tax dashboard"
        footerText="Don't have an account?"
        footerLinkLabel="Create one free"
        footerLinkTo={ROUTES.SIGNUP}
      >
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <FormInput
            id="login-email"
            type="email"
            label="Email Address"
            value={form.email}
            onChange={handleChange('email')}
            onBlur={handleBlur('email')}
            placeholder="you@example.com"
            icon={<MailIcon />}
            error={touched.email ? errors.email : ''}
            autoComplete="email"
            disabled={submitting}
          />

          <div>
            <FormInput
              id="login-password"
              type="password"
              label="Password"
              value={form.password}
              onChange={handleChange('password')}
              onBlur={handleBlur('password')}
              placeholder="••••••••"
              icon={<LockIcon />}
              error={touched.password ? errors.password : ''}
              autoComplete="current-password"
              disabled={submitting}
            />
            {/* Forgot password link */}
            <button
              type="button"
              onClick={() => setShowReset(true)}
              className="text-primary-400 hover:text-primary-300 text-xs font-medium mt-1.5 transition-colors float-right"
            >
              Forgot password?
            </button>
          </div>

          <div className="flex flex-col gap-2 mt-1">
            <button
              id="login-submit"
              type="submit"
              disabled={submitting}
              className="btn-primary w-full"
            >
              {submitting ? (
                <><SpinnerIcon /> Signing in...</>
              ) : (
                'Sign In'
              )}
            </button>
            
            <button
              id="demo-login"
              type="button"
              disabled={submitting}
              onClick={handleDemoLogin}
              className="btn-secondary w-full hover:bg-primary-600/10 hover:text-primary-400 hover:border-primary-500/30 transition-all"
            >
              Try Demo Account
            </button>
          </div>
        </form>

        {/* Sandbox Indicator */}
        <div className="mt-6 p-3.5 rounded-xl bg-primary-500/10 border border-primary-500/20 text-center animate-pulse-slow">
          <p className="text-primary-400 text-xs font-semibold">
            🚀 Running in Sandbox. Click "Try Demo Account" to log in instantly!
          </p>
        </div>
      </AuthLayout>

      {/* Forgot password modal */}
      {showReset && (
        <ForgotPasswordModal
          onClose={() => setShowReset(false)}
          resetPwd={resetPwd}
        />
      )}
    </>
  )
}

export default LoginPage
