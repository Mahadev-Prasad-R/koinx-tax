// ─── HarvestExecutionModal ──────────────────────────────────────
// High-fidelity modal to execute the tax-loss harvest.
// Handles step-by-step confirmation, wash-sale warnings, disclaimers, 
// replacement suggestions, and a success micro-interaction screen.

import { useState } from 'react'
import { usePortfolio } from '../../hooks/usePortfolio'
import { useHarvest }    from '../../hooks/useHarvest'
import { formatCurrency, formatPercent, getPnLColor } from '../../utils/formatters'

// Replacement asset helper maps
const REPLACEMENT_ASSETS = {
  BTC: [
    { symbol: 'ETH', name: 'Ethereum', logo: 'https://assets.coingecko.com/coins/images/279/thumb/ethereum.png', correlation: '0.85' },
    { symbol: 'SOL', name: 'Solana', logo: 'https://assets.coingecko.com/coins/images/4128/thumb/solana.png', correlation: '0.74' }
  ],
  ETH: [
    { symbol: 'BTC', name: 'Bitcoin', logo: 'https://assets.coingecko.com/coins/images/1/thumb/bitcoin.png', correlation: '0.85' },
    { symbol: 'SOL', name: 'Solana', logo: 'https://assets.coingecko.com/coins/images/4128/thumb/solana.png', correlation: '0.79' }
  ],
  SOL: [
    { symbol: 'AVAX', name: 'Avalanche', logo: 'https://assets.coingecko.com/coins/images/12559/thumb/Avalanche_Circle_RedWhite_Trans.png', correlation: '0.82' },
    { symbol: 'NEAR', name: 'Near Protocol', logo: 'https://assets.coingecko.com/coins/images/10365/thumb/near_button.png', correlation: '0.78' }
  ],
  ADA: [
    { symbol: 'DOT', name: 'Polkadot', logo: 'https://assets.coingecko.com/coins/images/12171/thumb/polkadot.png', correlation: '0.80' },
    { symbol: 'ALGO', name: 'Algorand', logo: 'https://assets.coingecko.com/coins/images/4380/thumb/download.png', correlation: '0.72' }
  ],
  DOT: [
    { symbol: 'ADA', name: 'Cardano', logo: 'https://assets.coingecko.com/coins/images/975/thumb/cardano.png', correlation: '0.80' },
    { symbol: 'ATOM', name: 'Cosmos', logo: 'https://assets.coingecko.com/coins/images/825/thumb/cosmos-atom-logo.png', correlation: '0.75' }
  ],
  AVAX: [
    { symbol: 'SOL', name: 'Solana', logo: 'https://assets.coingecko.com/coins/images/4128/thumb/solana.png', correlation: '0.82' },
    { symbol: 'FTM', name: 'Fantom', logo: 'https://assets.coingecko.com/coins/images/4001/thumb/Fantom.png', correlation: '0.76' }
  ]
}

const InfoIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
  </svg>
)

const WarningIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
)

const CheckCircleIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4 animate-bounce">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
)

const HarvestExecutionModal = ({ onClose }) => {
  const { executeHarvest, taxJurisdiction, annualIncome, summary } = usePortfolio()
  const { harvestList, totalSavings, clearHarvest } = useHarvest()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [harvestedRecords, setHarvestedRecords] = useState([])

  const isUS = taxJurisdiction === 'US'

  const handleConfirm = async () => {
    setLoading(true)
    try {
      // Simulate chain execution delay for realism
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      const records = await executeHarvest(harvestList)
      setHarvestedRecords(records)
      setSuccess(true)
      
      // Clear current selected harvest list
      clearHarvest()
    } catch (err) {
      console.error('Failed to execute harvest:', err)
    } finally {
      setLoading(false)
    }
  }

  // Aggregate stats
  const totalPnL = harvestList.reduce((sum, h) => sum + h.unrealizedPnL, 0)
  
  // Collect unique replacement recommendations based on current selection
  const replacementList = harvestList.reduce((arr, holding) => {
    const list = REPLACEMENT_ASSETS[holding.symbol] || []
    list.forEach(rec => {
      if (!arr.some(item => item.symbol === rec.symbol) && !harvestList.some(h => h.symbol === rec.symbol)) {
        arr.push({ ...rec, triggerSymbol: holding.symbol })
      }
    })
    return arr
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-950/80 backdrop-blur-md animate-fade-in">
      <div className="card w-full max-w-xl max-h-[90vh] overflow-y-auto no-scrollbar p-6 animate-slide-up flex flex-col gap-5">
        
        {success ? (
          /* ─── Success Screen State ─── */
          <div className="text-center py-6 flex flex-col gap-4 animate-fade-in">
            <CheckCircleIcon />
            <div>
              <h3 className="text-white font-extrabold text-2xl">Harvest Executed Successfully!</h3>
              <p className="text-dark-400 text-sm mt-1 max-w-md mx-auto">
                Your portfolio holdings have been updated and your realized losses are officially logged for tax calculations.
              </p>
            </div>

            {/* Metrics card */}
            <div className="grid grid-cols-2 gap-4 bg-dark-900 border border-surface-border p-4 rounded-2xl max-w-sm mx-auto w-full font-mono mt-2">
              <div className="text-left border-r border-surface-border pr-2">
                <p className="text-dark-500 text-3xs uppercase tracking-wider font-semibold">Realized Losses</p>
                <p className="text-loss text-lg font-bold mt-0.5">{formatCurrency(totalPnL)}</p>
              </div>
              <div className="text-left pl-2">
                <p className="text-dark-500 text-3xs uppercase tracking-wider font-semibold">Tax Savings (EST)</p>
                <p className="text-profit text-lg font-bold mt-0.5">
                  {isUS ? formatCurrency(totalSavings) : '$0.00'}
                </p>
              </div>
            </div>

            {/* Instructions */}
            <div className="p-4 rounded-2xl bg-surface-light border border-surface-border/50 max-w-md mx-auto text-xs text-dark-300 leading-relaxed text-left flex gap-3 mt-2">
              <span className="text-base shrink-0">📄</span>
              <p>
                These tax transactions are saved to your local database. You can review them anytime under the <strong>Tax Reports & History</strong> panel on the dashboard and export them to a tax compliance CSV.
              </p>
            </div>

            <button
              onClick={onClose}
              className="btn-primary w-full max-w-xs mx-auto mt-4 py-3 text-sm font-bold"
            >
              Done & Go to Dashboard
            </button>
          </div>
        ) : (
          /* ─── Confirmation Screen State ─── */
          <>
            {/* Header */}
            <div className="flex items-center justify-between border-b border-surface-border pb-4">
              <div>
                <h3 className="text-white font-bold text-lg">Confirm Tax Loss Harvest</h3>
                <p className="text-dark-500 text-xs mt-0.5">You are about to realize capital losses</p>
              </div>
              <button
                onClick={onClose}
                className="text-dark-500 hover:text-dark-200 p-1.5 rounded-lg hover:bg-surface-light transition-colors"
                aria-label="Close modal"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            {/* Items List */}
            <div className="flex flex-col gap-2.5">
              <label className="text-dark-400 text-xs font-semibold uppercase tracking-wider">Harvesting Positions ({harvestList.length})</label>
              <div className="border border-surface-border rounded-2xl divide-y divide-surface-border max-h-[120px] overflow-y-auto no-scrollbar bg-dark-900/50">
                {harvestList.map(holding => (
                  <div key={holding.id} className="p-3 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={holding.logo} alt={holding.symbol} className="w-6 h-6 rounded-full shrink-0" onError={e => { e.target.style.display = 'none' }} />
                      <span className="text-white font-semibold shrink-0">{holding.symbol}</span>
                      <span className="text-dark-500 truncate hidden sm:block">{holding.name}</span>
                    </div>
                    <div className="text-right font-mono font-medium shrink-0 flex items-center gap-6">
                      <span className="text-dark-300">{holding.quantity} {holding.symbol}</span>
                      <span className="text-loss">{formatCurrency(holding.unrealizedPnL)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pre vs Post Harvest Projection */}
            <div className="flex flex-col gap-2.5">
              <label className="text-dark-400 text-xs font-semibold uppercase tracking-wider">Pre vs. Post Harvest Projection</label>
              <div className="bg-dark-900 border border-surface-border p-3.5 rounded-2xl flex flex-col gap-2.5 font-mono text-2xs leading-none">
                <div className="grid grid-cols-3 text-dark-500 font-semibold uppercase border-b border-surface-border/50 pb-2">
                  <span>Metric</span>
                  <span className="text-right">Pre-Harvest</span>
                  <span className="text-right text-profit">Post-Harvest</span>
                </div>
                <div className="grid grid-cols-3 text-dark-200 py-0.5">
                  <span className="text-left font-sans text-dark-400 font-medium">Cost Basis</span>
                  <span className="text-right">{formatCurrency(summary.totalCost)}</span>
                  <span className="text-right text-profit font-bold">{formatCurrency(summary.totalCost - Math.abs(totalPnL))}</span>
                </div>
                <div className="grid grid-cols-3 text-dark-200 py-0.5">
                  <span className="text-left font-sans text-dark-400 font-medium">Realized P&L</span>
                  <span className="text-right">$0.00</span>
                  <span className="text-right text-loss font-bold">{formatCurrency(totalPnL)}</span>
                </div>
                <div className="grid grid-cols-3 text-dark-200 py-0.5">
                  <span className="text-left font-sans text-dark-400 font-medium">Est. Tax Liability</span>
                  <span className="text-right">{formatCurrency(summary.initialTaxLiability)}</span>
                  <span className="text-right text-profit font-bold">
                    {formatCurrency(Math.max(0, summary.initialTaxLiability - (isUS ? totalSavings : 0)))}
                  </span>
                </div>
                <div className="grid grid-cols-3 border-t border-surface-border/50 pt-2 font-bold text-xs">
                  <span className="text-left font-sans text-white">Net Tax Savings</span>
                  <span className="text-right font-sans text-dark-500">—</span>
                  <span className="text-right text-profit font-bold">
                    {isUS ? formatCurrency(totalSavings) : '$0.00'}
                  </span>
                </div>
              </div>
            </div>

            {/* Jurisdictional Warning Banners */}
            {isUS ? (
              <div className="p-3.5 rounded-2xl bg-loss-bg/30 border border-loss/20 flex gap-3 text-loss">
                <WarningIcon />
                <div className="text-left text-xs leading-relaxed">
                  <p className="font-bold uppercase tracking-wide text-2xs mb-0.5">IRS Compliance Note: Wash-Sale Rule</p>
                  <p className="text-loss/85 leading-normal text-3xs">
                    The IRS wash-sale rule disallows loss deductions if you buy the same cryptocurrency within 30 days before or after this sale. To preserve your tax write-off, wait at least 31 days before repurchasing these exact tokens.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-loss-bg/35 border border-loss/20 flex gap-3 text-loss">
                <WarningIcon />
                <div className="text-left text-xs leading-relaxed">
                  <p className="font-bold uppercase tracking-wide text-2xs mb-0.5">Section 115BBH VDA Disallowance</p>
                  <p className="text-loss/85 leading-normal text-3xs">
                    ⚠️ India VDA Income tax rules **strictly disallow** offsetting crypto losses against gains. Realizing these losses now **will not reduce** your taxes under Section 115BBH. Traditional tax loss harvesting is invalid in India.
                  </p>
                </div>
              </div>
            )}

            {/* US Replacement Assets Recommendations */}
            {isUS && replacementList.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-dark-400">
                  <InfoIcon />
                  <span>Maintain Exposure (Replacement Allocations)</span>
                </div>
                <p className="text-dark-500 text-3xs leading-relaxed text-left -mt-1.5">
                  To keep your exposure to these ecosystem gains while staying wash-sale compliant, you can re-allocate your harvested capital into these closely correlated alternative assets:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {replacementList.slice(0, 2).map(rec => (
                    <div key={rec.symbol} className="flex items-center justify-between p-3 rounded-2xl bg-surface-light border border-surface-border hover:border-primary-500/20 transition-all">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={rec.logo} alt={rec.symbol} className="w-7 h-7 rounded-full shrink-0" />
                        <div className="min-w-0">
                          <p className="text-white font-bold text-xs leading-none">{rec.symbol}</p>
                          <p className="text-dark-500 text-3xs mt-1 truncate">{rec.name}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-3xs font-bold text-primary-400 bg-primary-500/10 border border-primary-500/20 px-2 py-1 rounded-lg">
                          {rec.correlation} Match
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer Summary & Buttons */}
            <div className="border-t border-surface-border pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-1 bg-dark-950/20">
              <div className="text-left font-mono">
                <p className="text-dark-500 text-2xs uppercase tracking-wider font-semibold">Total Realized losses</p>
                <p className="text-loss text-xl font-bold mt-0.5">{formatCurrency(totalPnL)}</p>
              </div>

              <div className="flex gap-3 w-full sm:w-auto">
                <button
                  onClick={onClose}
                  disabled={loading}
                  className="btn-secondary flex-1 sm:flex-initial py-2.5 px-5 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={loading}
                  className="btn-primary flex-1 sm:flex-initial py-2.5 px-6 rounded-xl font-bold shadow-glow-blue bg-primary-600 hover:bg-primary-500 focus:ring-primary-500"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.3"/><path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>
                      Executing...
                    </span>
                  ) : (
                    'Execute Harvest'
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default HarvestExecutionModal
