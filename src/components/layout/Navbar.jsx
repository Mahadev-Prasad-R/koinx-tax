// ─── Navbar ───────────────────────────────────────────────────
// Features:
//   ✅ Sticky top with glassmorphism blur
//   ✅ Active route highlighting
//   ✅ Harvest badge counter
//   ✅ User avatar dropdown (logout)
//   ✅ Mobile hamburger menu
//   ✅ Animated mobile drawer

import { useState, useRef, useEffect } from 'react'
import { NavLink, useNavigate }        from 'react-router-dom'
import { useAuth }     from '../../hooks/useAuth'
import { useHarvest }  from '../../hooks/useHarvest'
import { ROUTES }      from '../../constants/routes'

// ─── Icons ────────────────────────────────────────────────────
const GridIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
)
const CoinsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/>
    <path d="M7 6h1v4"/><path d="m16.71 13.88.7.71-2.82 2.82"/>
  </svg>
)
const MenuIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
)
const XIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)
const LogoutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
    <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
)

// ─── Nav Items ────────────────────────────────────────────────
const NAV_ITEMS = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD, icon: <GridIcon /> },
  { label: 'Holdings',  to: ROUTES.HOLDINGS,  icon: <CoinsIcon /> },
]

// ─── NavItem Component ─────────────────────────────────────────
const NavItem = ({ to, label, icon, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) =>
      `flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
        isActive
          ? 'bg-primary-600/20 text-primary-400 border border-primary-500/30'
          : 'text-dark-400 hover:text-dark-100 hover:bg-surface-lighter'
      }`
    }
  >
    {icon}
    {label}
  </NavLink>
)

// ─── Navbar ────────────────────────────────────────────────────
const Navbar = () => {
  const { user, logout }   = useAuth()
  const { harvestCount }   = useHarvest()
  const navigate           = useNavigate()
  const [mobileOpen, setMobileOpen]     = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Close mobile menu on route change
  const handleNavClick = () => setMobileOpen(false)

  const handleLogout = async () => {
    setDropdownOpen(false)
    await logout()
    navigate(ROUTES.LOGIN)
  }

  const initials = (user?.displayName || user?.email || 'U')
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <>
      {/* ── Desktop Navbar ─────────────────────────────────── */}
      <nav className="sticky top-0 z-50 border-b border-surface-border bg-dark-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-4">

            {/* Logo */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-glow-blue">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white" fillOpacity="0.9"/>
                  <path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="hidden sm:block">
                <p className="text-white font-bold text-base leading-none">KoinX</p>
                <p className="text-dark-500 text-2xs font-medium tracking-widest uppercase">Tax Harvesting</p>
              </div>
            </div>

            {/* Desktop nav links */}
            <div className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map(item => (
                <NavItem key={item.to} {...item} />
              ))}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
              {/* Harvest badge */}
              {harvestCount > 0 && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-profit-bg border border-profit/30 animate-fade-in">
                  <span className="w-2 h-2 rounded-full bg-profit animate-pulse" />
                  <span className="text-profit text-xs font-semibold">{harvestCount} Harvesting</span>
                </div>
              )}

              {/* Avatar + Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  id="user-menu-btn"
                  onClick={() => setDropdownOpen(p => !p)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-surface-lighter transition-all duration-200 group"
                  aria-label="User menu"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center border-2 border-primary-500/40 group-hover:border-primary-400/60 transition-colors">
                    <span className="text-white text-xs font-bold">{initials}</span>
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-dark-200 text-xs font-semibold leading-none">
                      {user?.displayName || 'User'}
                    </p>
                    <p className="text-dark-500 text-2xs mt-0.5 truncate max-w-[120px]">
                      {user?.email}
                    </p>
                  </div>
                  <svg
                    width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    className={`text-dark-500 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
                  >
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>

                {/* Dropdown */}
                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 card shadow-card-hover animate-slide-down z-50 overflow-hidden">
                    {/* User info */}
                    <div className="px-4 py-3 border-b border-surface-border">
                      <p className="text-dark-200 text-sm font-semibold truncate">{user?.displayName}</p>
                      <p className="text-dark-500 text-xs truncate mt-0.5">{user?.email}</p>
                    </div>
                    {/* Logout */}
                    <button
                      id="logout-btn"
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 w-full px-4 py-3 text-sm text-dark-300 hover:text-loss hover:bg-loss-bg transition-all duration-200"
                    >
                      <LogoutIcon />
                      Sign out
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile hamburger */}
              <button
                id="mobile-menu-btn"
                onClick={() => setMobileOpen(p => !p)}
                className="md:hidden btn-ghost rounded-xl p-2"
                aria-label="Toggle mobile menu"
              >
                {mobileOpen ? <XIcon /> : <MenuIcon />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile Menu Drawer ────────────────────────────── */}
        {mobileOpen && (
          <div className="md:hidden border-t border-surface-border bg-dark-950/95 backdrop-blur-md animate-slide-down">
            <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
              {NAV_ITEMS.map(item => (
                <NavItem key={item.to} {...item} onClick={handleNavClick} />
              ))}

              {harvestCount > 0 && (
                <div className="flex items-center gap-2 px-3.5 py-2">
                  <span className="w-2 h-2 rounded-full bg-profit animate-pulse" />
                  <span className="text-profit text-sm font-semibold">{harvestCount} position{harvestCount > 1 ? 's' : ''} in harvest list</span>
                </div>
              )}

              <div className="divider my-2" />
              <button
                onClick={handleLogout}
                className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-dark-400 hover:text-loss rounded-xl transition-colors"
              >
                <LogoutIcon />
                Sign out
              </button>
            </div>
          </div>
        )}
      </nav>
    </>
  )
}

export default Navbar
