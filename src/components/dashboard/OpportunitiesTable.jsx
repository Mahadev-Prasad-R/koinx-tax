// ─── OpportunitiesTable ───────────────────────────────────────
// Shows all holdings with unrealized losses — candidates for harvesting.
// User can click "Add to Harvest" to move them to the HarvestSummaryPanel.

import { usePortfolio } from '../../hooks/usePortfolio'
import { useHarvest }   from '../../hooks/useHarvest'
import { getHarvestOpportunities } from '../../utils/taxCalculator'
import { formatCurrency, formatPercent } from '../../utils/formatters'

const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)
const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)

const OpportunitiesTable = () => {
  const { holdings, loading } = usePortfolio()
  const { toggleHarvest, isHarvested } = useHarvest()

  const opportunities = getHarvestOpportunities(holdings)

  if (loading) {
    return (
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-surface-border">
          <div className="skeleton h-4 w-48 rounded" />
        </div>
        <div className="divide-y divide-surface-border">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="px-5 py-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-3">
                <div className="skeleton w-9 h-9 rounded-full" />
                <div className="flex flex-col gap-1.5">
                  <div className="skeleton h-3.5 w-12 rounded" />
                  <div className="skeleton h-3 w-20 rounded" />
                </div>
              </div>
              <div className="skeleton h-8 w-28 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (opportunities.length === 0) {
    return (
      <div className="card p-8 text-center">
        <div className="text-4xl mb-3">🎉</div>
        <p className="text-dark-200 font-semibold">No harvestable losses!</p>
        <p className="text-dark-500 text-sm mt-1">All your positions are currently in profit.</p>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-surface-border flex items-center justify-between">
        <div>
          <h3 className="section-title text-base">Harvest Opportunities</h3>
          <p className="text-dark-500 text-xs mt-0.5">
            {opportunities.length} loss positions · sorted by largest loss
          </p>
        </div>
        <span className="glow-pill-red">{opportunities.length} losses</span>
      </div>

      {/* Table */}
      <div className="divide-y divide-surface-border">
        {opportunities.map(holding => {
          const harvested = isHarvested(holding.id)
          return (
            <div
              key={holding.id}
              className={`px-5 py-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between transition-colors duration-150 ${
                harvested ? 'bg-profit-bg/30' : 'hover:bg-surface-light/40'
              }`}
            >
              {/* Asset info */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative">
                  <img
                    src={holding.logo}
                    alt={holding.symbol}
                    className="w-9 h-9 rounded-full shrink-0"
                    onError={e => { e.target.style.display = 'none' }}
                  />
                  {harvested && (
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-profit border-2 border-dark-950 flex items-center justify-center">
                      <CheckIcon />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-dark-100 text-sm font-semibold">{holding.symbol}</p>
                    <span className="text-dark-500 text-xs hidden sm:block">{holding.name}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-loss text-xs font-mono font-semibold">
                      {formatCurrency(holding.unrealizedPnL)}
                    </p>
                    <span className="text-dark-600 text-xs">
                      ({formatPercent(holding.unrealizedPnLPercent)})
                    </span>
                  </div>
                </div>
              </div>

              {/* Right side */}
              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right hidden md:block">
                  <p className="text-dark-300 text-xs font-mono">{formatCurrency(holding.currentValue)}</p>
                  <p className="text-dark-600 text-2xs mt-0.5">{holding.quantity} {holding.symbol}</p>
                </div>

                <button
                  onClick={() => toggleHarvest(holding)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    harvested
                      ? 'bg-profit-bg text-profit border border-profit/30 hover:bg-loss-bg hover:text-loss hover:border-loss/30'
                      : 'bg-surface-lighter text-dark-300 border border-surface-border hover:bg-primary-600/20 hover:text-primary-400 hover:border-primary-500/30'
                  }`}
                >
                  {harvested ? (
                    <><CheckIcon /> Added</>
                  ) : (
                    <><PlusIcon /> Harvest</>
                  )}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default OpportunitiesTable
