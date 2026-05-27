// ─── StatCard — Reusable Dashboard Metric Card ───────────────
// Displays: label, value, change badge, optional icon
// Used in: DashboardPage for all 4 summary metrics

const ArrowUpIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>
  </svg>
)
const ArrowDownIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>
  </svg>
)

const StatCard = ({
  label,
  value,
  change,
  changeLabel,
  isPositive,
  isNeutral = false,
  icon,
  accentColor = 'primary',
  loading = false,
}) => {
  const colorMap = {
    primary: { glow: 'shadow-glow-blue',  border: 'border-primary-500/20', bg: 'bg-primary-500/10',  text: 'text-primary-400' },
    profit:  { glow: 'shadow-glow-green', border: 'border-profit/20',      bg: 'bg-profit-bg',       text: 'text-profit' },
    loss:    { glow: 'shadow-glow-red',   border: 'border-loss/20',        bg: 'bg-loss-bg',         text: 'text-loss' },
    accent:  { glow: '',                  border: 'border-accent/20',      bg: 'bg-accent/10',       text: 'text-accent' },
  }
  const colors = colorMap[accentColor] || colorMap.primary

  if (loading) {
    return (
      <div className="card p-6 animate-pulse">
        <div className="skeleton h-3 w-24 rounded mb-4" />
        <div className="skeleton h-8 w-36 rounded mb-3" />
        <div className="skeleton h-3 w-20 rounded" />
      </div>
    )
  }

  return (
    <div className={`card p-6 hover:${colors.border} transition-all duration-300 hover:-translate-y-0.5 hover:${colors.glow} group`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <p className="stat-label">{label}</p>
        {icon && (
          <div className={`w-9 h-9 rounded-xl ${colors.bg} border ${colors.border} flex items-center justify-center ${colors.text}`}>
            {icon}
          </div>
        )}
      </div>

      {/* Value */}
      <p className={`text-2xl sm:text-3xl font-bold font-mono tracking-tight mb-2 ${
        isNeutral ? 'text-dark-100' : isPositive ? 'text-profit' : isPositive === false ? 'text-loss' : 'text-dark-100'
      }`}>
        {value}
      </p>

      {/* Change badge */}
      {(change !== undefined || changeLabel) && (
        <div className="flex items-center gap-1.5">
          {change !== undefined && (
            <span className={`stat-change ${
              isNeutral ? 'text-dark-400' :
              isPositive ? 'text-profit' : 'text-loss'
            }`}>
              {!isNeutral && (isPositive ? <ArrowUpIcon /> : <ArrowDownIcon />)}
              {change}
            </span>
          )}
          {changeLabel && (
            <span className="text-dark-500 text-xs">{changeLabel}</span>
          )}
        </div>
      )}
    </div>
  )
}

export default StatCard
