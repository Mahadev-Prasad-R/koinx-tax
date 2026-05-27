// ─── AuthLayout ───────────────────────────────────────────────
// Shared wrapper for Login and Signup pages.
// Keeps both pages DRY — same background, logo, and layout.

import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'

const AuthLayout = ({ children, title, subtitle, footerText, footerLinkLabel, footerLinkTo }) => {
  return (
    <div className="min-h-screen bg-dark-950 bg-mesh flex items-center justify-center p-4">
      {/* Ambient glow orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-primary-600/8 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-accent/6 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-primary-500/4 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md animate-slide-up">
        {/* Card */}
        <div className="card p-8 shadow-card">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-glow-blue">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white" fillOpacity="0.9"/>
                <path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <span className="text-white font-bold text-lg leading-none">KoinX</span>
              <p className="text-dark-500 text-2xs font-medium tracking-widest uppercase mt-0.5">Tax Loss Harvesting</p>
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-2xl font-bold text-white mb-1">{title}</h1>
          <p className="text-dark-400 text-sm mb-7">{subtitle}</p>

          {/* Page-specific content */}
          {children}

          {/* Footer link */}
          {footerText && (
            <p className="text-center text-dark-400 text-sm mt-6">
              {footerText}{' '}
              <Link
                to={footerLinkTo}
                className="text-primary-400 hover:text-primary-300 font-semibold transition-colors duration-200"
              >
                {footerLinkLabel}
              </Link>
            </p>
          )}
        </div>

        {/* Bottom branding */}
        <p className="text-center text-dark-600 text-xs mt-4">
          © 2024 KoinX · Crypto Tax Made Simple
        </p>
      </div>
    </div>
  )
}

export default AuthLayout
