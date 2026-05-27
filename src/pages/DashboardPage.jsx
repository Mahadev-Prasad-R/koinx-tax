// ─── DashboardPage ───────────────────────────────────────────
// Main application dashboard.
// Uses real portfolio data from PortfolioContext right away.
// Consists of: Stat cards, Harvest Opportunities list, and Harvest List sidebar.

import { usePortfolio } from '../hooks/usePortfolio'
import { useAuth }      from '../hooks/useAuth'
import { formatCurrency, formatPercent } from '../utils/formatters'
import StatCard from '../components/dashboard/StatCard'
import OpportunitiesTable from '../components/dashboard/OpportunitiesTable'
import HarvestSummaryPanel from '../components/dashboard/HarvestSummaryPanel'
import TaxOptimizerPanel from '../components/dashboard/TaxOptimizerPanel'
import TaxReportsPanel from '../components/dashboard/TaxReportsPanel'
import PrePostHarvestImpactCard from '../components/dashboard/PrePostHarvestImpactCard'

// ─── SVG Icons for StatCards ──────────────────────────────────
// ... (WalletIcon, TrendIcon, TargetIcon, PiggyIcon icons are unchanged)

const WalletIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2"/>
    <path d="M12 4v16M2 10h20"/>
  </svg>
)

const TrendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
    <polyline points="16 7 22 7 22 13"/>
  </svg>
)

const TargetIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <circle cx="12" cy="12" r="6"/>
    <circle cx="12" cy="12" r="2"/>
  </svg>
)

const PiggyIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 5c-1.5 0-2.8 1.4-3 2-2.2-1.9-6.3-1.9-8.5 0-.2-.6-1.5-2-3-2C3.2 5 2 6.5 2 8c0 3.8 3.5 10 10 10s10-6.2 10-10c0-1.5-1.2-3-2.5-3z"/>
    <path d="M12 14v4M10 18h4"/>
  </svg>
)

const DashboardPage = () => {
  const { user }    = useAuth()
  const { summary, loading, taxJurisdiction } = usePortfolio()

  return (
    <>
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-2xl font-bold text-white">
          Welcome back, {user?.displayName?.split(' ')[0] || 'there'} 👋
        </h1>
        <p className="text-dark-400 mt-1">Here's your portfolio tax overview</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Portfolio Value */}
        <StatCard
          label="Portfolio Value"
          value={formatCurrency(summary.totalValue)}
          change={formatPercent(summary.totalPnLPct)}
          changeLabel="all time"
          isPositive={summary.totalPnL >= 0}
          icon={<WalletIcon />}
          accentColor="primary"
          loading={loading}
        />

        {/* Unrealized P&L */}
        <StatCard
          label="Unrealized P&L"
          value={formatCurrency(summary.totalPnL)}
          change={summary.totalPnL !== 0 ? formatPercent(summary.totalPnLPct) : undefined}
          changeLabel="across all holdings"
          isPositive={summary.totalPnL >= 0}
          icon={<TrendIcon />}
          accentColor={summary.totalPnL >= 0 ? 'profit' : 'loss'}
          loading={loading}
        />

        {/* Harvestable Loss */}
        <StatCard
          label="Harvestable Loss"
          value={formatCurrency(summary.totalHarvestableLoss)}
          change={`${summary.opportunityCount}`}
          changeLabel="positions"
          isPositive={false}
          icon={<TargetIcon />}
          accentColor="loss"
          loading={loading}
        />

        {/* Estimated Tax Savings */}
        <StatCard
          label="Estimated Tax Savings"
          value={formatCurrency(summary.estimatedTaxSavings)}
          changeLabel={taxJurisdiction === 'IN' ? 'Offsets disallowed (Sec. 115BBH)' : 'if you harvest now'}
          isPositive={taxJurisdiction === 'IN' ? false : true}
          icon={<PiggyIcon />}
          accentColor={taxJurisdiction === 'IN' ? 'loss' : 'profit'}
          loading={loading}
        />
      </div>

      {/* Pre vs. Post Harvest Impact Card */}
      <div className="mt-8">
        <PrePostHarvestImpactCard />
      </div>

      {/* Interactive Tax Optimizer Panel */}
      <div className="mt-8">
        <TaxOptimizerPanel />
      </div>

      {/* Main Grid: Opportunities + Harvest list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        <div className="lg:col-span-2">
          <OpportunitiesTable />
        </div>
        <div className="lg:col-span-1">
          <HarvestSummaryPanel />
        </div>
      </div>

      {/* Tax Reports & Completed Harvest History */}
      <div className="mt-8">
        <TaxReportsPanel />
      </div>
    </>
  )
}

export default DashboardPage
