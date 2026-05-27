// ─── HoldingsPage ──────────────────────────────────────────────
// Shows the complete table of user crypto assets.
// Features: Search, sorting, filtering (all/gainers/losers), and harvest actions.

import { usePortfolio } from '../hooks/usePortfolio'
import { useHarvest }    from '../hooks/useHarvest'
import { FILTER_OPTIONS } from '../constants/portfolio'
import {
  formatCurrency,
  formatPercent,
  formatCryptoQty,
  getPnLColor,
} from '../utils/formatters'

// ─── SVG Icons ────────────────────────────────────────────────
const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-dark-500">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
)

const CloseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

const PlusIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
)

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)

// ─── Sorting Arrow ────────────────────────────────────────────
const SortArrow = ({ columnKey, sortConfig }) => {
  if (sortConfig.key !== columnKey) {
    return (
      <svg className="w-3 h-3 text-dark-600 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />
      </svg>
    )
  }
  return sortConfig.direction === 'asc' ? (
    <svg className="w-3 h-3 text-primary-400" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
    </svg>
  ) : (
    <svg className="w-3 h-3 text-primary-400" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
  )
}

// ─── Clickable Header with Sort ───────────────────────────────
const SortableHeader = ({ label, columnKey, sortConfig, onSort, className = "" }) => (
  <th className={`${className} group cursor-pointer select-none`} onClick={() => onSort(columnKey)}>
    <div className={`flex items-center gap-1.5 ${className.includes('text-right') ? 'justify-end' : ''}`}>
      <span>{label}</span>
      <SortArrow columnKey={columnKey} sortConfig={sortConfig} />
    </div>
  </th>
)

const HoldingsPage = () => {
  const {
    filteredHoldings,
    loading,
    summary,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    sortConfig,
    handleSort,
  } = usePortfolio()

  const { toggleHarvest, isHarvested } = useHarvest()

  const clearSearchAndFilters = () => {
    setSearchQuery('')
    setActiveFilter(FILTER_OPTIONS.ALL)
  }

  return (
    <>
      {/* Page Header */}
      <div className="mb-8 animate-fade-in flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Holdings</h1>
          <p className="text-dark-400 mt-1">
            {filteredHoldings.length} assets · {formatCurrency(summary.totalValue)} total value
          </p>
        </div>

        {/* Small Floating Savings Indicator */}
        {summary.estimatedTaxSavings > 0 && (
          <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-profit-bg border border-profit/30 animate-pulse-slow">
            <span className="w-2.5 h-2.5 rounded-full bg-profit" />
            <div>
              <p className="text-profit text-2xs uppercase tracking-wider font-semibold">Available Tax Savings</p>
              <p className="text-white font-bold text-sm font-mono">{formatCurrency(summary.estimatedTaxSavings)}</p>
            </div>
          </div>
        )}
      </div>

      {/* Control Bar: Search & Filters */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface p-4 rounded-2xl border border-surface-border">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
            <SearchIcon />
          </div>
          <input
            type="text"
            className="input pl-10 pr-9 w-full bg-dark-900 border border-surface-border hover:border-dark-600 focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
            placeholder="Search asset by symbol or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-3 flex items-center text-dark-500 hover:text-dark-200 transition-colors"
            >
              <CloseIcon />
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 bg-dark-900 p-1.5 rounded-xl border border-surface-border shrink-0">
          <button
            onClick={() => setActiveFilter(FILTER_OPTIONS.ALL)}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeFilter === FILTER_OPTIONS.ALL
                ? 'bg-surface-lighter text-white shadow-sm border border-surface-border'
                : 'text-dark-400 hover:text-dark-200'
            }`}
          >
            All Assets
          </button>
          <button
            onClick={() => setActiveFilter(FILTER_OPTIONS.GAINERS)}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeFilter === FILTER_OPTIONS.GAINERS
                ? 'bg-profit-bg text-profit border border-profit/20'
                : 'text-dark-400 hover:text-profit/80'
            }`}
          >
            Gains
          </button>
          <button
            onClick={() => setActiveFilter(FILTER_OPTIONS.LOSERS)}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
              activeFilter === FILTER_OPTIONS.LOSERS
                ? 'bg-loss-bg text-loss border border-loss/20'
                : 'text-dark-400 hover:text-loss/80'
            }`}
          >
            Losses
          </button>
        </div>
      </div>

      {/* Holdings Table */}
      {filteredHoldings.length === 0 && !loading ? (
        <div className="card p-12 text-center animate-fade-in">
          <div className="text-4xl mb-4">🔍</div>
          <h3 className="text-white font-semibold text-base">No assets match your search</h3>
          <p className="text-dark-400 text-xs mt-1 max-w-sm mx-auto">
            We couldn't find any results for "{searchQuery}". Try refining your search query or changing your filters.
          </p>
          <button
            onClick={clearSearchAndFilters}
            className="btn-secondary btn-sm mt-4"
          >
            Clear Search & Filters
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="table-container no-scrollbar">
            <table className="table">
              <thead>
                <tr>
                  <SortableHeader
                    label="Asset"
                    columnKey="symbol"
                    sortConfig={sortConfig}
                    onSort={handleSort}
                  />
                  <SortableHeader
                    label="Price"
                    columnKey="currentPrice"
                    sortConfig={sortConfig}
                    onSort={handleSort}
                    className="text-right"
                  />
                  <SortableHeader
                    label="Avg Buy Price"
                    columnKey="avgBuyPrice"
                    sortConfig={sortConfig}
                    onSort={handleSort}
                    className="text-right"
                  />
                  <SortableHeader
                    label="Holdings"
                    columnKey="quantity"
                    sortConfig={sortConfig}
                    onSort={handleSort}
                    className="text-right"
                  />
                  <SortableHeader
                    label="Current Value"
                    columnKey="currentValue"
                    sortConfig={sortConfig}
                    onSort={handleSort}
                    className="text-right"
                  />
                  <SortableHeader
                    label="Unrealized P&L"
                    columnKey="unrealizedPnL"
                    sortConfig={sortConfig}
                    onSort={handleSort}
                    className="text-right"
                  />
                  <th className="text-right whitespace-nowrap">Tax Action</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? [...Array(6)].map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="skeleton w-8 h-8 rounded-full" />
                            <div className="flex flex-col gap-1">
                              <div className="skeleton h-3.5 w-10 rounded" />
                              <div className="skeleton h-3 w-16 rounded" />
                            </div>
                          </div>
                        </td>
                        {[...Array(5)].map((_, j) => (
                          <td key={j} className="text-right">
                            <div className="skeleton h-4 w-16 rounded ml-auto" />
                          </td>
                        ))}
                        <td className="text-right">
                          <div className="skeleton h-8 w-24 rounded-xl ml-auto" />
                        </td>
                      </tr>
                    ))
                  : filteredHoldings.map((holding) => {
                      const harvested = isHarvested(holding.id)
                      return (
                        <tr key={holding.id} className={harvested ? 'bg-profit-bg/20' : ''}>
                          {/* Asset Info */}
                          <td>
                            <div className="flex items-center gap-3">
                              <img
                                src={holding.logo}
                                alt={holding.symbol}
                                className="w-8 h-8 rounded-full shrink-0"
                                onError={(e) => {
                                  e.target.style.display = 'none'
                                }}
                              />
                              <div>
                                <p className="text-white font-semibold">{holding.symbol}</p>
                                <p className="text-dark-500 text-xs">{holding.name}</p>
                              </div>
                            </div>
                          </td>

                          {/* Current Price */}
                          <td className="text-right text-dark-200 font-mono text-sm font-medium">
                            {formatCurrency(holding.currentPrice)}
                          </td>

                          {/* Avg Buy Price */}
                          <td className="text-right text-dark-400 font-mono text-xs">
                            {formatCurrency(holding.avgBuyPrice)}
                          </td>

                          {/* Quantity */}
                          <td className="text-right font-mono text-xs">
                            <span className="text-dark-200 font-medium">
                              {formatCryptoQty(holding.quantity)}
                            </span>{' '}
                            <span className="text-dark-500">{holding.symbol}</span>
                          </td>

                          {/* Value */}
                          <td className="text-right text-dark-200 font-mono text-sm font-semibold">
                            {formatCurrency(holding.currentValue)}
                          </td>

                          {/* Unrealized P&L */}
                          <td className="text-right">
                            <div className={`${getPnLColor(holding.unrealizedPnL)} font-mono text-sm font-semibold`}>
                              {holding.unrealizedPnL > 0 ? '+' : ''}
                              {formatCurrency(holding.unrealizedPnL)}
                            </div>
                            <div className={`text-2xs font-mono font-medium ${getPnLColor(holding.unrealizedPnLPercent)}`}>
                              {holding.unrealizedPnLPercent > 0 ? '+' : ''}
                              {formatPercent(holding.unrealizedPnLPercent)}
                            </div>
                          </td>

                          {/* Action Button */}
                          <td className="text-right">
                            {holding.isProfit ? (
                              <span className="text-3xs font-bold text-dark-500 bg-dark-800/40 border border-dark-700/30 px-2 py-1 rounded-lg select-none">
                                In Profit
                              </span>
                            ) : (
                              <button
                                onClick={() => toggleHarvest(holding)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-2xs font-bold transition-all duration-200 ${
                                  harvested
                                    ? 'bg-profit-bg text-profit border border-profit/30 hover:bg-loss-bg hover:text-loss hover:border-loss/30'
                                    : 'bg-surface-lighter text-dark-300 border border-surface-border hover:bg-primary-600/20 hover:text-primary-400 hover:border-primary-500/30'
                                }`}
                              >
                                {harvested ? (
                                  <>
                                    <CheckIcon /> Added
                                  </>
                                ) : (
                                  <>
                                    <PlusIcon /> Harvest
                                  </>
                                )}
                              </button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )
}

export default HoldingsPage
