// ─── PrePostHarvestImpactCard ─────────────────────────────────
// A premium dashboard widget that shows a detailed, real-time 
// projection of the portfolio's tax health before and after harvesting.
//
// Features:
//   1. Potential Impact Mode (if no holdings selected - shows max possible savings)
//   2. Active Simulation Mode (if assets selected - shows selection impact)
//   3. Side-by-side metrics with comparison visualizers
//   4. US IRS wash-sale correlation sync vs. India Section 115BBH alerts

import { usePortfolio } from '../../hooks/usePortfolio'
import { useHarvest }    from '../../hooks/useHarvest'
import { formatCurrency, formatPercent } from '../../utils/formatters'

// SVG Icons
const ComparisonArrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-profit shrink-0 mx-2 animate-pulse">
    <line x1="5" y1="12" x2="19" y2="12"/>
    <polyline points="12 5 19 12 12 19"/>
  </svg>
)

const InfoCircle = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
  </svg>
)

const LightBulbIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary-400">
    <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .6 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/>
    <line x1="9" y1="18" x2="15" y2="18"/>
    <line x1="10" y1="22" x2="14" y2="22"/>
  </svg>
)

const PrePostHarvestImpactCard = () => {
  const { summary, taxJurisdiction, realizedLosses, loading } = usePortfolio()
  const { harvestList, totalSavings, harvestCount } = useHarvest()

  if (loading) {
    return (
      <div className="card p-6 animate-pulse border border-surface-border">
        <div className="skeleton h-5 w-1/3 rounded mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="skeleton h-24 rounded-xl" />
          <div className="skeleton h-24 rounded-xl" />
          <div className="skeleton h-24 rounded-xl" />
        </div>
      </div>
    )
  }

  // Calculate parameters
  const isUS = taxJurisdiction === 'US'
  const currentRealizedPnL = realizedLosses.reduce((sum, r) => sum + r.realizedPnL, 0)
  
  // Decide simulation mode:
  // If harvestCount is 0, we show POTENTIAL impact (harvesting all opportunities).
  // If harvestCount > 0, we show CURRENT SELECTED impact.
  const isPotentialMode = harvestCount === 0

  const totalPnLSimulated = isPotentialMode
    ? summary.totalHarvestableLoss
    : harvestList.reduce((sum, h) => sum + Math.abs(h.unrealizedPnL), 0)

  const activeSavings = isPotentialMode
    ? summary.estimatedTaxSavings
    : totalSavings

  // Pre-Harvest values
  const preCostBasis = summary.totalCost
  const preTaxLiability = summary.initialTaxLiability
  const preRealizedPnL = currentRealizedPnL

  // Post-Harvest values
  const postCostBasis = summary.totalCost - totalPnLSimulated
  const postTaxLiability = isUS ? Math.max(0, preTaxLiability - activeSavings) : preTaxLiability
  const postRealizedPnL = currentRealizedPnL - totalPnLSimulated

  // Savings percent relative to original tax bill
  const savingsPercent = preTaxLiability > 0 ? (activeSavings / preTaxLiability) * 100 : 0
  const maxPotentialSavings = summary.estimatedTaxSavings

  return (
    <div className="card overflow-hidden border border-surface-border bg-gradient-to-br from-surface to-surface/40 shadow-glow-blue/5">
      {/* Widget Header */}
      <div className="px-5 py-4 border-b border-surface-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-surface-light/30">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isPotentialMode ? 'bg-primary-400' : 'bg-profit'}`}></span>
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isPotentialMode ? 'bg-primary-500' : 'bg-profit'}`}></span>
            </span>
            <h3 className="section-title text-base font-bold text-white">
              Tax Harvesting Impact Projection
            </h3>
          </div>
          <p className="text-dark-500 text-xs mt-0.5">
            {isPotentialMode 
              ? 'Showing maximum tax optimization potential' 
              : `Showing projection for ${harvestCount} selected position${harvestCount > 1 ? 's' : ''}`
            }
          </p>
        </div>

        <div>
          {isPotentialMode ? (
            <span className="glow-pill-blue flex items-center gap-1">
              <LightBulbIcon />
              Potential Mode
            </span>
          ) : (
            <span className="glow-pill-green flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-profit animate-pulse" />
              Live Selection Mode
            </span>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-5 flex flex-col gap-6">
        
        {/* Dynamic Simulation Callout banner if no positions are selected yet */}
        {isPotentialMode && (
          <div className="p-3.5 rounded-xl bg-primary-500/5 border border-primary-500/20 flex gap-3 items-center text-left text-primary-300">
            <InfoCircle />
            <div className="text-xs leading-normal">
              <span className="font-semibold text-white">No positions selected yet.</span> We are showing your <span className="font-semibold text-primary-400">maximum optimization potential</span>. Use the <span className="underline font-medium">Harvest Opportunities</span> table below to select individual assets and customize your simulation!
            </div>
          </div>
        )}

        {/* Side-by-Side Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Card 1: Estimated Tax Bill */}
          <div className="bg-dark-900/40 border border-surface-border/50 rounded-xl p-4 flex flex-col justify-between transition-all duration-300 hover:border-primary-500/20 group">
            <div className="flex items-center justify-between mb-3">
              <span className="text-dark-400 text-xs font-semibold uppercase tracking-wider">Est. Tax Liability</span>
              {isUS && activeSavings > 0 && (
                <span className="text-3xs font-bold font-mono px-2 py-0.5 rounded-md bg-profit-bg text-profit border border-profit/20">
                  Save {formatPercent(savingsPercent, false)}
                </span>
              )}
            </div>

            <div className="flex items-end justify-between font-mono">
              <div className="text-left">
                <span className="text-3xs text-dark-500 uppercase font-sans">Pre-Harvest</span>
                <p className="text-dark-300 text-sm font-semibold">{formatCurrency(preTaxLiability)}</p>
              </div>

              <ComparisonArrow />

              <div className="text-right">
                <span className="text-3xs text-profit uppercase font-sans">Post-Harvest</span>
                <p className="text-profit text-lg font-bold">
                  {formatCurrency(postTaxLiability)}
                </p>
              </div>
            </div>

            {/* Custom mini bar visualizer */}
            {isUS && preTaxLiability > 0 && (
              <div className="w-full h-1 bg-dark-950 rounded-full mt-3 overflow-hidden">
                <div 
                  style={{ width: `${Math.max(5, 100 - savingsPercent)}%` }} 
                  className="h-full bg-gradient-to-r from-primary-500 to-profit transition-all duration-500 ease-out"
                />
              </div>
            )}
          </div>

          {/* Card 2: Cost Basis */}
          <div className="bg-dark-900/40 border border-surface-border/50 rounded-xl p-4 flex flex-col justify-between transition-all duration-300 hover:border-primary-500/20">
            <div className="flex items-center justify-between mb-3">
              <span className="text-dark-400 text-xs font-semibold uppercase tracking-wider">Cost Basis</span>
              {totalPnLSimulated > 0 && (
                <span className="text-3xs font-bold font-mono px-2 py-0.5 rounded-md bg-loss-bg/30 text-loss border border-loss/20">
                  Reduced -{formatPercent((totalPnLSimulated / (preCostBasis || 1)) * 100, false)}
                </span>
              )}
            </div>

            <div className="flex items-end justify-between font-mono">
              <div className="text-left">
                <span className="text-3xs text-dark-500 uppercase font-sans">Pre-Harvest</span>
                <p className="text-dark-300 text-sm font-semibold">{formatCurrency(preCostBasis)}</p>
              </div>

              <ComparisonArrow />

              <div className="text-right">
                <span className="text-3xs text-profit uppercase font-sans">Post-Harvest</span>
                <p className="text-white text-lg font-bold">
                  {formatCurrency(postCostBasis)}
                </p>
              </div>
            </div>

            {preCostBasis > 0 && (
              <div className="w-full h-1 bg-dark-950 rounded-full mt-3 overflow-hidden">
                <div 
                  style={{ width: `${Math.max(5, (postCostBasis / preCostBasis) * 100)}%` }} 
                  className="h-full bg-primary-600 transition-all duration-500 ease-out"
                />
              </div>
            )}
          </div>

          {/* Card 3: Realized P&L */}
          <div className="bg-dark-900/40 border border-surface-border/50 rounded-xl p-4 flex flex-col justify-between transition-all duration-300 hover:border-primary-500/20">
            <div className="flex items-center justify-between mb-3">
              <span className="text-dark-400 text-xs font-semibold uppercase tracking-wider">Booked Loss (Tax Offset)</span>
              {totalPnLSimulated > 0 && (
                <span className="text-3xs font-bold font-mono px-2 py-0.5 rounded-md bg-primary-500/10 text-primary-400 border border-primary-500/20">
                  +{formatCurrency(totalPnLSimulated)} Loss
                </span>
              )}
            </div>

            <div className="flex items-end justify-between font-mono">
              <div className="text-left">
                <span className="text-3xs text-dark-500 uppercase font-sans">Pre-Harvest</span>
                <p className={`text-sm font-semibold ${preRealizedPnL < 0 ? 'text-loss' : preRealizedPnL > 0 ? 'text-profit' : 'text-dark-300'}`}>
                  {formatCurrency(preRealizedPnL)}
                </p>
              </div>

              <ComparisonArrow />

              <div className="text-right">
                <span className="text-3xs text-loss uppercase font-sans">Post-Harvest</span>
                <p className="text-loss text-lg font-bold">
                  {formatCurrency(postRealizedPnL)}
                </p>
              </div>
            </div>

            <div className="w-full h-1 bg-dark-950 rounded-full mt-3 overflow-hidden">
              <div 
                className="h-full bg-loss transition-all duration-500 ease-out w-full"
              />
            </div>
          </div>

        </div>

        {/* Bottom Banner Summary */}
        <div className="p-4 rounded-xl border border-surface-border/60 bg-surface flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <span className="text-3xs font-bold uppercase tracking-wider text-dark-500">
              Estimated Net Savings Achieved
            </span>
            <p className="text-2xl font-extrabold font-mono text-profit mt-0.5">
              {formatCurrency(activeSavings)}
            </p>
            <p className="text-dark-400 text-3xs mt-1">
              {isUS 
                ? `Reduces tax liability directly by offsetting up to ${formatCurrency(totalPnLSimulated)} in capital gains.`
                : 'Offsetting disallowed in India. Reported flat rate flat tax applies per transaction.'}
            </p>
          </div>

          <div className="flex flex-col gap-1.5 items-end justify-center">
            {isUS ? (
              <div className="text-right text-3xs text-dark-500 leading-relaxed max-w-xs font-sans">
                💡 <span className="font-semibold text-white">Tax Optimization Tip:</span> Harvesting locks in these paper losses to reduce your tax bill. Use replacement recommendations inside the confirmation modal to stay invested.
              </div>
            ) : (
              <div className="bg-loss-bg/30 text-loss border border-loss/20 p-2.5 rounded-lg text-3xs leading-relaxed max-w-xs text-left">
                ⚠️ <span className="font-bold">Indian Section 115BBH Rules:</span> Losses cannot offset VDA gains. Gains are taxed flat at 30% per asset. Harvesting here has no effect on other tax obligations.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

export default PrePostHarvestImpactCard
