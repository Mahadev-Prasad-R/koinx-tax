// ─── SignupPage — Full Implementation ─────────────────────────
// Features:
//   ✅ Name, email, password, confirm password fields
//   ✅ Real-time password strength meter
//   ✅ Field-level validation on blur + on submit
//   ✅ Firebase signup via useAuth
//   ✅ Terms checkbox
//   ✅ Loading state on button
//   ✅ Redirect to dashboard on success

import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useAuth }        from '../hooks/useAuth'
import { ROUTES }         from '../constants/routes'
import AuthLayout         from '../components/auth/AuthLayout'
import FormInput          from '../components/auth/FormInput'
import PasswordStrength   from '../components/auth/PasswordStrength'

// ─── Icons ────────────────────────────────────────────────────
const UserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
)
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
const validate = ({ displayName, email, password, confirmPassword, agreed }) => {
  const errors = {}
  if (!displayName || displayName.trim().length < 2)
    errors.displayName = 'Enter your full name (min 2 chars).'
  if (!email || !/\S+@\S+\.\S+/.test(email))
    errors.email = 'Enter a valid email address.'
  if (!password || password.length < 6)
    errors.password = 'Password must be at least 6 characters.'
  if (password !== confirmPassword)
    errors.confirmPassword = 'Passwords do not match.'
  if (!agreed)
    errors.agreed = 'You must agree to the terms.'
  return errors
}

// ─── SignupPage ────────────────────────────────────────────────
const SignupPage = () => {
  const { signup, isAuthenticated, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    displayName:     '',
    email:           '',
    password:        '',
    confirmPassword: '',
    agreed:          false,
  })
  const [errors, setErrors]         = useState({})
  const [touched, setTouched]       = useState({})
  const [submitting, setSubmitting] = useState(false)

  // Redirect already-logged-in users
  if (!authLoading && isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />
  }

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  const handleBlur = (field) => () => {
    setTouched(prev => ({ ...prev, [field]: true }))
    const fieldErrors = validate(form)
    setErrors(prev => ({ ...prev, [field]: fieldErrors[field] || '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const allErrors = validate(form)
    setErrors(allErrors)
    setTouched({ displayName: true, email: true, password: true, confirmPassword: true, agreed: true })
    if (Object.keys(allErrors).length > 0) return

    setSubmitting(true)
    try {
      await signup({
        email:       form.email,
        password:    form.password,
        displayName: form.displayName.trim(),
      })
      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch {
      // Error toast handled in AuthContext
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start optimizing your crypto taxes today"
      footerText="Already have an account?"
      footerLinkLabel="Sign in"
      footerLinkTo={ROUTES.LOGIN}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* Full Name */}
        <FormInput
          id="signup-name"
          type="text"
          label="Full Name"
          value={form.displayName}
          onChange={handleChange('displayName')}
          onBlur={handleBlur('displayName')}
          placeholder="Satoshi Nakamoto"
          icon={<UserIcon />}
          error={touched.displayName ? errors.displayName : ''}
          autoComplete="name"
          disabled={submitting}
        />

        {/* Email */}
        <FormInput
          id="signup-email"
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

        {/* Password + Strength */}
        <div>
          <FormInput
            id="signup-password"
            type="password"
            label="Password"
            value={form.password}
            onChange={handleChange('password')}
            onBlur={handleBlur('password')}
            placeholder="Min. 6 characters"
            icon={<LockIcon />}
            error={touched.password ? errors.password : ''}
            autoComplete="new-password"
            disabled={submitting}
          />
          <PasswordStrength password={form.password} />
        </div>

        {/* Confirm Password */}
        <FormInput
          id="signup-confirm-password"
          type="password"
          label="Confirm Password"
          value={form.confirmPassword}
          onChange={handleChange('confirmPassword')}
          onBlur={handleBlur('confirmPassword')}
          placeholder="Re-enter password"
          icon={<LockIcon />}
          error={touched.confirmPassword ? errors.confirmPassword : ''}
          autoComplete="new-password"
          disabled={submitting}
        />

        {/* Terms checkbox */}
        <div>
          <label className="flex items-start gap-3 cursor-pointer group">
            <div className="relative mt-0.5">
              <input
                id="signup-terms"
                type="checkbox"
                checked={form.agreed}
                onChange={handleChange('agreed')}
                className="sr-only"
              />
              <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                form.agreed
                  ? 'bg-primary-600 border-primary-600'
                  : 'bg-transparent border-surface-border group-hover:border-primary-500/60'
              }`}>
                {form.agreed && (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                )}
              </div>
            </div>
            <span className="text-dark-400 text-sm leading-snug">
              I agree to the{' '}
              <span className="text-primary-400 hover:text-primary-300 transition-colors cursor-pointer">Terms of Service</span>
              {' '}and{' '}
              <span className="text-primary-400 hover:text-primary-300 transition-colors cursor-pointer">Privacy Policy</span>
            </span>
          </label>
          {touched.agreed && errors.agreed && (
            <p className="text-loss text-xs mt-1 animate-fade-in">{errors.agreed}</p>
          )}
        </div>

        {/* Submit */}
        <button
          id="signup-submit"
          type="submit"
          disabled={submitting}
          className="btn-primary w-full mt-1"
        >
          {submitting ? (
            <><SpinnerIcon /> Creating account...</>
          ) : (
            'Create Account'
          )}
        </button>
      </form>

      {/* Feature highlights */}
      <div className="mt-5 grid grid-cols-3 gap-2">
        {[
          { icon: '🔒', text: 'Secure' },
          { icon: '⚡', text: 'Instant' },
          { icon: '💰', text: 'Tax Savings' },
        ].map(({ icon, text }) => (
          <div key={text} className="flex flex-col items-center gap-1 p-2 rounded-xl bg-surface-light border border-surface-border">
            <span className="text-lg">{icon}</span>
            <span className="text-dark-400 text-2xs font-medium">{text}</span>
          </div>
        ))}
      </div>
    </AuthLayout>
  )
}

export default SignupPage
