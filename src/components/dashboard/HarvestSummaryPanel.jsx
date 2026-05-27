// ─── HarvestSummaryPanel ──────────────────────────────────────
// Shows the current harvest list + estimated tax savings.
// Lives on the Dashboard. Updates live as user adds/removes positions.

import { useState } from 'react'
import { useHarvest }   from '../../hooks/useHarvest'
import { usePortfolio } from '../../hooks/usePortfolio'
import { formatCurrency, formatPercent, getPnLColor } from '../../utils/formatters'
import HarvestExecutionModal from './HarvestExecutionModal'

const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
)
const LeafIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
  </svg>
)

const HarvestSummaryPanel = () => {
  const { harvestList, totalSavings, removeFromHarvest, clearHarvest, harvestCount } = useHarvest()
  const { summary, taxJurisdiction } = usePortfolio()
  const [showConfirmModal, setShowConfirmModal] = useState(false)

  if (harvestCount === 0) {
    return (
      <div className="card p-6 flex flex-col items-center justify-center text-center min-h-[200px] gap-3">
        <div className="w-14 h-14 rounded-2xl bg-surface-light border border-surface-border flex items-center justify-center text-dark-500">
          <LeafIcon />
        </div>
        <div>
          <p className="text-dark-300 font-semibold text-sm">No positions selected</p>
          <p className="text-dark-500 text-xs mt-1">Add loss positions from Holdings to start harvesting</p>
        </div>
      </div>
    )
  }

  const totalPnL = harvestList.reduce((sum, h) => sum + h.unrealizedPnL, 0)

  return (
    <>
      <div className="card overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="px-5 py-4 border-b border-surface-border flex items-center justify-between">
          <div>
            <h3 className="section-title text-base">Harvest List</h3>
            <p className="text-dark-500 text-xs mt-0.5">{harvestCount} position{harvestCount > 1 ? 's' : ''} selected</p>
          </div>
          <button
            onClick={clearHarvest}
            className="btn-ghost btn-sm text-dark-500 hover:text-loss"
            title="Clear all"
          >
            Clear all
          </button>
        </div>

        {/* Positions list */}
        <div className="divide-y divide-surface-border">
          {harvestList.map(holding => (
            <div key={holding.id} className="px-5 py-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between hover:bg-surface-light/40 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={holding.logo}
                  alt={holding.symbol}
                  className="w-8 h-8 rounded-full shrink-0"
                  onError={e => { e.target.style.display = 'none' }}
                />
                <div className="min-w-0">
                  <p className="text-dark-100 text-sm font-semibold">{holding.symbol}</p>
                  <p className={`text-xs font-mono ${getPnLColor(holding.unrealizedPnL)}`}>
                    {formatCurrency(holding.unrealizedPnL)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right hidden sm:block">
                  <p className="text-loss text-xs font-semibold font-mono">
                    {formatPercent(holding.unrealizedPnLPercent)}
                  </p>
                  <p className="text-dark-500 text-2xs">{formatCurrency(holding.currentValue)}</p>
                </div>
                <button
                  onClick={() => removeFromHarvest(holding.id)}
                  className="text-dark-600 hover:text-loss transition-colors p-1.5 rounded-lg hover:bg-loss-bg"
                  aria-label={`Remove ${holding.symbol}`}
                >
                  <TrashIcon />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Dynamic Tax Impact Preview */}
        <div className="px-5 py-3 bg-dark-900/60 border-t border-surface-border text-2xs font-mono">
          <p className="text-dark-500 font-semibold uppercase text-3xs tracking-wider mb-2 text-left">Tax Loss Impact Preview</p>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center text-dark-400">
              <span className="font-sans">Cost Basis</span>
              <div className="flex gap-1.5">
                <span className="line-through text-dark-600">{formatCurrency(summary.totalCost)}</span>
                <span className="text-profit font-bold">➔ {formatCurrency(summary.totalCost - Math.abs(totalPnL))}</span>
              </div>
            </div>
            <div className="flex justify-between items-center text-dark-400">
              <span className="font-sans">Est. Tax Liability</span>
              <div className="flex gap-1.5">
                <span className="line-through text-dark-600">{formatCurrency(summary.initialTaxLiability)}</span>
                <span className="text-profit font-bold">
                  ➔ {formatCurrency(Math.max(0, summary.initialTaxLiability - (taxJurisdiction === 'US' ? totalSavings : 0)))}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tax savings footer */}
        <div className="px-5 py-4 bg-profit-bg border-t border-profit/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-profit text-xs font-semibold uppercase tracking-wide">Estimated Tax Savings</p>
              <p className="text-profit text-2xl font-bold font-mono mt-0.5">
                {formatCurrency(totalSavings)}
              </p>
            </div>
            <button
              onClick={() => setShowConfirmModal(true)}
              className="btn-primary btn-sm shadow-glow-green bg-profit hover:bg-profit-dark focus:ring-profit"
            >
              Harvest Now
            </button>
          </div>
          <p className="text-profit/60 text-xs mt-2">
            Based on 30% short-term + 20% long-term tax rates
          </p>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <HarvestExecutionModal onClose={() => setShowConfirmModal(false)} />
      )}
    </>
  )
}

export default HarvestSummaryPanel

