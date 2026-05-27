// ─── TaxOptimizerPanel ──────────────────────────────────────────
// A senior-level interactive component that enables users to:
//   1. Toggle tax jurisdictions (US IRS Rules vs. India VDA Rules)
//   2. Adjust annual income brackets dynamically via a custom slider
//   3. Visualize their tax liability vs. harvested savings in a dynamic pure-CSS/SVG chart.
//   4. Learn about Section 115BBH VDA compliance in India.

import { usePortfolio } from '../../hooks/usePortfolio'
import { useHarvest }    from '../../hooks/useHarvest'
import { formatCurrency, formatPercent } from '../../utils/formatters'
import { getUSTaxRates } from '../../utils/taxCalculator'

// ─── SVG Icons ────────────────────────────────────────────────
const InfoIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 mt-0.5">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
  </svg>
)

const UsFlag = () => (
  <svg width="16" height="12" viewBox="0 0 7410 3900" className="rounded-sm">
    <rect width="7410" height="3900" fill="#b22234"/>
    <path d="M0,300H7410M0,900H7410M0,1500H7410M0,2100H7410M0,2700H7410M0,3300H7410" stroke="#fff" strokeWidth="300"/>
    <rect width="2964" height="2100" fill="#3c3b6e"/>
  </svg>
)

const InFlag = () => (
  <svg width="16" height="12" viewBox="0 0 900 600" className="rounded-sm">
    <rect width="900" height="600" fill="#f93"/>
    <rect y="200" width="900" height="400" fill="#fff"/>
    <rect y="400" width="900" height="200" fill="#128807"/>
    <circle cx="450" cy="300" r="40" fill="none" stroke="#000080" strokeWidth="4"/>
  </svg>
)

const TaxOptimizerPanel = () => {
  const {
    taxJurisdiction,
    setTaxJurisdiction,
    annualIncome,
    setAnnualIncome,
    summary,
  } = usePortfolio()

  const { totalSavings, harvestCount, harvestList } = useHarvest()

  // Calculate parameters
  const isUS = taxJurisdiction === 'US'
  const rates = isUS ? getUSTaxRates(annualIncome) : { shortTerm: 0.30, longTerm: 0.30 }
  
  // Tax calculations
  const taxBefore = summary.initialTaxLiability
  const taxSaved  = isUS ? totalSavings : 0
  const taxAfter  = Math.max(0, taxBefore - taxSaved)

  // Chart Percentages
  const maxLiability = Math.max(1, taxBefore)
  const savingsPct = Math.min(100, (taxSaved / maxLiability) * 100)
  const remainingPct = Math.max(0, 100 - savingsPct)

  const totalPnL = harvestList.reduce((sum, h) => sum + h.unrealizedPnL, 0)

  return (
    <div className="card overflow-hidden grid grid-cols-1 lg:grid-cols-5 border border-surface-border">
      {/* ─── Left Section: Interactive Tax Settings (2/5 width) ─── */}
      <div className="lg:col-span-2 p-5 lg:border-r border-surface-border flex flex-col justify-between gap-5 bg-surface/50">
        <div>
          <h3 className="section-title text-base">Tax Configuration</h3>
          <p className="text-dark-500 text-xs mt-0.5">Select jurisdiction and customize rates</p>
        </div>

        {/* Toggle Jurisdictions */}
        <div className="flex flex-col gap-2.5">
          <label className="text-dark-400 text-xs font-semibold uppercase tracking-wider">Jurisdiction</label>
          <div className="grid grid-cols-2 gap-2 bg-dark-900 p-1 rounded-xl border border-surface-border">
            <button
              onClick={() => setTaxJurisdiction('US')}
              className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                isUS
                  ? 'bg-surface-lighter text-white shadow-sm border border-surface-border'
                  : 'text-dark-400 hover:text-dark-200'
              }`}
            >
              <UsFlag />
              United States (IRS)
            </button>
            <button
              onClick={() => setTaxJurisdiction('IN')}
              className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
                !isUS
                  ? 'bg-surface-lighter text-white shadow-sm border border-surface-border'
                  : 'text-dark-400 hover:text-dark-200'
              }`}
            >
              <InFlag />
              India (VDA)
            </button>
          </div>
        </div>

        {/* Income / Tax Brackets */}
        {isUS ? (
          <div className="flex flex-col gap-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <label className="text-dark-400 text-xs font-semibold uppercase tracking-wider">Annual Income</label>
              <span className="text-primary-400 font-mono text-sm font-bold">{formatCurrency(annualIncome, { decimals: 0 })}</span>
            </div>
            <input
              type="range"
              min="10000"
              max="250000"
              step="5000"
              value={annualIncome}
              onChange={(e) => setAnnualIncome(Number(e.target.value))}
              className="w-full h-1.5 bg-dark-900 rounded-lg appearance-none cursor-pointer accent-primary-600 focus:outline-none"
            />
            {/* Brackets Details */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-surface-border/50 text-2xs">
              <div>
                <p className="text-dark-500 font-medium">Short-Term Tax Rate</p>
                <p className="text-white font-mono font-bold text-xs mt-0.5">{formatPercent(rates.shortTerm * 100)}</p>
              </div>
              <div>
                <p className="text-dark-500 font-medium">Long-Term Tax Rate</p>
                <p className="text-white font-mono font-bold text-xs mt-0.5">{formatPercent(rates.longTerm * 100)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 animate-fade-in">
            <label className="text-dark-400 text-xs font-semibold uppercase tracking-wider">VDA Flat Tax Rates</label>
            <div className="bg-loss-bg/30 border border-loss/20 p-3 rounded-xl flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-dark-300 font-medium">Section 115BBH Slab</span>
                <span className="text-loss font-mono font-bold">30.00%</span>
              </div>
              <p className="text-dark-500 text-3xs leading-relaxed text-left">
                ⚠️ Virtual Digital Assets (VDA) are taxed at a flat 30% plus surcharges. Capital losses cannot be set off against VDA gains or any other income.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ─── Right Section: Interactive Chart & Visualizer (3/5 width) ─── */}
      <div className="lg:col-span-3 p-5 flex flex-col justify-between gap-4">
        <div>
          <h3 className="section-title text-base">Tax Impact Visualizer</h3>
          <p className="text-dark-500 text-xs mt-0.5">Real-time projection of capital gains liability</p>
        </div>

        {/* Dynamic Interactive Chart Stack */}
        <div className="flex flex-col gap-4">
          {/* Legend / Metrics */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs">
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-1.5 text-dark-400">
                <span className="w-2.5 h-2.5 rounded-full bg-dark-500" />
                <span>Original Liability</span>
              </div>
              <span className="text-dark-200 font-mono font-bold text-sm mt-0.5">{formatCurrency(taxBefore)}</span>
            </div>

            {isUS && (
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-1.5 text-profit">
                  <span className="w-2.5 h-2.5 rounded-full bg-profit" />
                  <span>Harvested Savings</span>
                </div>
                <span className="text-profit font-mono font-bold text-sm mt-0.5">-{formatCurrency(taxSaved)}</span>
              </div>
            )}

            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-1.5 text-primary-400">
                <span className="w-2.5 h-2.5 rounded-full bg-primary-500" />
                <span>Net Tax Owed</span>
              </div>
              <span className="text-white font-mono font-bold text-sm mt-0.5">{formatCurrency(taxAfter)}</span>
            </div>
          </div>

          {/* Visual Stack Bar */}
          <div className="w-full h-8 bg-dark-900 rounded-xl overflow-hidden flex border border-surface-border relative group">
            {taxBefore === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-dark-500 text-xs font-semibold bg-dark-900/50">
                No Capital Gains Tax Liabilities
              </div>
            ) : (
              <>
                {/* Savings block */}
                {isUS && taxSaved > 0 && (
                  <div
                    style={{ width: `${savingsPct}%` }}
                    className="h-full bg-profit/80 hover:bg-profit transition-all duration-500 ease-out flex items-center justify-center font-mono text-2xs font-bold text-dark-950 truncate px-1 shadow-[inset_-2px_0_4px_rgba(0,0,0,0.2)]"
                    title={`Saved: ${formatCurrency(taxSaved)}`}
                  >
                    {savingsPct > 10 && `${formatPercent(savingsPct, false)} Saved`}
                  </div>
                )}
                {/* Remaining liability block */}
                <div
                  style={{ width: `${remainingPct}%` }}
                  className="h-full bg-primary-600/80 hover:bg-primary-500 transition-all duration-500 ease-out flex items-center justify-center font-mono text-2xs font-bold text-white truncate px-1"
                  title={`Net Owed: ${formatCurrency(taxAfter)}`}
                >
                  {remainingPct > 10 && `${formatCurrency(taxAfter)} Net`}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Pre vs. Post Harvest Impact Comparison */}
        <div className="border-t border-surface-border/40 pt-3 flex flex-col gap-2">
          <p className="text-dark-500 font-semibold uppercase text-3xs tracking-wider text-left">Pre-Harvest vs. Post-Harvest Impact</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-2xs font-mono">
            <div className="bg-dark-900/40 border border-surface-border/50 p-2.5 rounded-xl text-left flex flex-col gap-1">
              <span className="font-sans text-dark-400 font-medium">Cost Basis</span>
              <div className="flex justify-between items-center text-xs">
                <span className="text-dark-500">Pre-Harvest</span>
                <span className="text-white font-bold">{formatCurrency(summary.totalCost)}</span>
              </div>
              <div className="flex justify-between items-center text-xs border-t border-surface-border/30 pt-1.5 mt-0.5">
                <span className="text-profit">Post-Harvest</span>
                <span className="text-profit font-bold">➔ {formatCurrency(summary.totalCost - Math.abs(totalPnL))}</span>
              </div>
            </div>
            <div className="bg-dark-900/40 border border-surface-border/50 p-2.5 rounded-xl text-left flex flex-col gap-1">
              <span className="font-sans text-dark-400 font-medium">Est. Tax Liability</span>
              <div className="flex justify-between items-center text-xs">
                <span className="text-dark-500">Pre-Harvest</span>
                <span className="text-white font-bold">{formatCurrency(taxBefore)}</span>
              </div>
              <div className="flex justify-between items-center text-xs border-t border-surface-border/30 pt-1.5 mt-0.5">
                <span className="text-profit">Post-Harvest</span>
                <span className="text-profit font-bold">➔ {formatCurrency(taxAfter)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Jurisdictional Banner */}
        {isUS ? (
          <div className="p-3 rounded-xl bg-profit-bg/20 border border-profit/20 flex gap-2.5 items-start text-profit animate-fade-in">
            <InfoIcon />
            <div className="text-left">
              <p className="text-2xs font-bold uppercase tracking-wider">US Tax Loss Harvesting Active</p>
              <p className="text-3xs text-profit/80 mt-0.5 leading-normal">
                {harvestCount > 0
                  ? `Nice! Harvesting ${harvestCount} position${harvestCount > 1 ? 's' : ''} reduces your capital gains liability by ${formatCurrency(taxSaved)}.`
                  : 'Select unrealized loss positions below to offset capital gains and reduce your estimated tax bill in real-time!'}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-loss-bg/20 border border-loss/20 flex gap-2.5 items-start text-loss animate-fade-in">
            <InfoIcon />
            <div className="text-left">
              <p className="text-2xs font-bold uppercase tracking-wider">Legal Notice: India VDA Rules (Section 115BBH)</p>
              <p className="text-3xs text-loss/85 mt-0.5 leading-normal">
                Tax loss harvesting is not allowed to offset gains from other tokens in India. Traditional harvesting is disabled. Ensure compliance by reporting gains per token flat at 30%.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TaxOptimizerPanel
