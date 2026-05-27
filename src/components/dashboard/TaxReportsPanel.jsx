// ─── TaxReportsPanel ──────────────────────────────────────────
// Shows user's completed tax loss harvests (realized transactions).
// Features: Summary stats, historical grid of harvested tokens, and CSV exports.

import { usePortfolio } from '../../hooks/usePortfolio'
import { formatCurrency, formatPercent, getPnLColor } from '../../utils/formatters'

// SVG Icons
const ReportIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-primary-400">
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
    <polyline points="10 9 9 9 8 9"/>
  </svg>
)

const DownloadIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
)

const EmptyStateIcon = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-dark-600 mx-auto mb-2">
    <rect width="18" height="18" x="3" y="3" rx="2"/>
    <path d="M3 9h18M9 21V9"/>
  </svg>
)

const TaxReportsPanel = () => {
  const { realizedLosses, taxJurisdiction } = usePortfolio()

  // Calculate totals
  const totalRealizedLoss = realizedLosses.reduce((sum, item) => sum + item.realizedPnL, 0)
  const totalTaxSaved = realizedLosses.reduce((sum, item) => sum + item.taxSaved, 0)

  // Export realized transactions as a CSV
  const handleExportCSV = () => {
    if (realizedLosses.length === 0) return

    // Create CSV header
    const headers = ['Asset', 'Quantity Sold', 'Purchase Buy Price (USD)', 'Sale Harvest Price (USD)', 'Realized PnL (USD)', 'Estimated Tax Saved (USD)', 'Harvested Timestamp']
    
    // Create rows
    const rows = realizedLosses.map(item => [
      item.symbol,
      item.quantitySold,
      item.avgBuyPrice,
      item.salePrice,
      item.realizedPnL,
      item.taxSaved,
      item.harvestedAt
    ])

    // Construct CSV content
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n')
    
    // Create hidden download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `koinx_tax_harvest_report_${new Date().getFullYear()}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="card overflow-hidden">
      {/* Panel Header */}
      <div className="px-5 py-4 border-b border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-600/10 border border-primary-500/20 flex items-center justify-center">
            <ReportIcon />
          </div>
          <div className="text-left">
            <h3 className="section-title text-base">Tax Reports & History</h3>
            <p className="text-dark-500 text-xs mt-0.5">Realized losses and compliance transactions</p>
          </div>
        </div>

        {realizedLosses.length > 0 && (
          <button
            onClick={handleExportCSV}
            className="btn-secondary btn-sm self-start sm:self-center inline-flex items-center gap-2 hover:bg-primary-500/10 hover:text-primary-400 hover:border-primary-500/30 transition-all font-semibold"
          >
            <DownloadIcon /> Export CSV Report
          </button>
        )}
      </div>

      {/* Main Body */}
      {realizedLosses.length === 0 ? (
        <div className="p-10 text-center animate-fade-in flex flex-col items-center justify-center min-h-[220px]">
          <EmptyStateIcon />
          <p className="text-dark-300 font-semibold text-sm">No tax transactions logged yet</p>
          <p className="text-dark-500 text-xs mt-1 max-w-sm">
            Once you execute a harvest, your realized capital loss logs and tax reports will automatically generate here.
          </p>
        </div>
      ) : (
        <div className="animate-fade-in">
          {/* Summary Banner */}
          <div className="px-5 py-3.5 bg-dark-900/50 border-b border-surface-border grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
            <div>
              <p className="text-dark-500 text-3xs uppercase tracking-wider font-semibold">Total Harvests</p>
              <p className="text-white font-bold text-sm mt-0.5">{realizedLosses.length} positions</p>
            </div>
            <div>
              <p className="text-dark-500 text-3xs uppercase tracking-wider font-semibold">Realized P&L</p>
              <p className="text-loss font-bold text-sm mt-0.5">{formatCurrency(totalRealizedLoss)}</p>
            </div>
            <div>
              <p className="text-dark-500 text-3xs uppercase tracking-wider font-semibold">Jurisdiction</p>
              <p className="text-white font-bold text-sm mt-0.5">{taxJurisdiction === 'US' ? 'US (IRS)' : 'India (VDA)'}</p>
            </div>
            <div>
              <p className="text-dark-500 text-3xs uppercase tracking-wider font-semibold">Tax Saved (EST)</p>
              <p className="text-profit font-bold text-sm mt-0.5">
                {taxJurisdiction === 'US' ? formatCurrency(totalTaxSaved) : '$0.00 disallow'}
              </p>
            </div>
          </div>

          {/* Transactions List */}
          <div className="table-container no-scrollbar max-h-[300px] overflow-y-auto">
            <table className="table border-none">
              <thead>
                <tr className="bg-dark-950/20">
                  <th>Asset</th>
                  <th className="text-right">Qty Realized</th>
                  <th className="text-right">Purchase Price</th>
                  <th className="text-right">Sale Price</th>
                  <th className="text-right">Realized Losses</th>
                  <th className="text-right">Tax Savings</th>
                  <th className="text-right">Harvest Date</th>
                </tr>
              </thead>
              <tbody>
                {realizedLosses.map(item => (
                  <tr key={item.id} className="hover:bg-surface-light/20 transition-colors">
                    {/* Asset */}
                    <td>
                      <div className="flex items-center gap-2">
                        <img
                          src={item.logo}
                          alt={item.symbol}
                          className="w-6 h-6 rounded-full shrink-0"
                          onError={e => { e.target.style.display = 'none' }}
                        />
                        <span className="text-white font-semibold">{item.symbol}</span>
                      </div>
                    </td>
                    {/* Qty */}
                    <td className="text-right text-dark-300 font-mono text-xs">
                      {item.quantitySold}
                    </td>
                    {/* Purchase buy price */}
                    <td className="text-right text-dark-400 font-mono text-xs">
                      {formatCurrency(item.avgBuyPrice)}
                    </td>
                    {/* Sale price */}
                    <td className="text-right text-dark-300 font-mono text-xs">
                      {formatCurrency(item.salePrice)}
                    </td>
                    {/* Realized losses */}
                    <td className="text-right text-loss font-mono text-xs font-semibold">
                      {formatCurrency(item.realizedPnL)}
                    </td>
                    {/* Tax Savings */}
                    <td className="text-right font-mono text-xs font-semibold text-profit">
                      {taxJurisdiction === 'US' ? formatCurrency(item.taxSaved) : '$0.00'}
                    </td>
                    {/* Harvest Date */}
                    <td className="text-right text-dark-500 text-3xs">
                      {new Date(item.harvestedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default TaxReportsPanel
