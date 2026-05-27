// ─── PortfolioContext ─────────────────────────────────────────
// Manages the user's holdings data and search/filter/sort state.
//
// WHAT IT PROVIDES:
//   holdings         → full list of all crypto assets
//   filteredHoldings → holdings after search + filter + sort applied
//   summary          → computed portfolio metrics (value, PnL, etc.)
//   searchQuery      → current search string
//   activeFilter     → 'all' | 'gainers' | 'losers'
//   sortConfig       → { key, direction }
//   loading          → data fetch in progress
//   setSearchQuery() → update search
//   setActiveFilter()→ update filter
//   setSortConfig()  → update sort

import { createContext, useState, useEffect, useMemo, useCallback } from 'react'
import { FILTER_OPTIONS } from '../constants/portfolio'
import { calcPortfolioSummary, getUSTaxRates } from '../utils/taxCalculator'
import { sortHoldings }         from '../utils/formatters'
import { useAuth }              from '../hooks/useAuth'
import {
  fetchUserHoldings,
  saveUserHoldings,
  fetchRealizedLosses,
  saveRealizedLosses,
} from '../services/portfolioService'

export const PortfolioContext = createContext(null)

export const PortfolioProvider = ({ children }) => {
  const { user }                        = useAuth()
  const [holdings, setHoldings]         = useState([])
  const [realizedLosses, setRealizedLosses] = useState([])
  const [loading, setLoading]           = useState(true)
  const [searchQuery, setSearchQuery]   = useState('')
  const [activeFilter, setActiveFilter] = useState(FILTER_OPTIONS.ALL)
  const [sortConfig, setSortConfig]     = useState({ key: 'currentValue', direction: 'desc' })
  const [taxJurisdiction, setTaxJurisdiction] = useState('US') // 'US' | 'IN'
  const [annualIncome, setAnnualIncome]       = useState(75000) // Default $75,000

  // ── Load holdings and realized losses reactively ───────────
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        const uid = user?.uid || 'demo-user-id'
        const [userHoldings, userRealized] = await Promise.all([
          fetchUserHoldings(uid),
          fetchRealizedLosses(uid),
        ])

        // Fetch live market prices from CoinGecko Public API
        let livePrices = {}
        try {
          const coinIds = userHoldings.map(h => h.id).join(',')
          if (coinIds) {
            const response = await fetch(
              `https://api.coingecko.com/api/v3/simple/price?ids=${coinIds}&vs_currencies=usd`
            )
            if (response.ok) {
              livePrices = await response.json()
            }
          }
        } catch (apiError) {
          console.warn('Failed to fetch live prices from CoinGecko, using local fallback:', apiError)
        }

        // Merge live prices and recalculate derived P&L stats
        const updatedHoldings = userHoldings.map(holding => {
          const livePriceObj = livePrices[holding.id]
          const currentPrice = livePriceObj && livePriceObj.usd !== undefined
            ? livePriceObj.usd
            : holding.currentPrice

          const currentValue = holding.quantity * currentPrice
          const costBasis = holding.costBasis || (holding.quantity * holding.avgBuyPrice)
          const unrealizedPnL = currentValue - costBasis
          const unrealizedPnLPercent = costBasis > 0 ? (unrealizedPnL / costBasis) * 100 : 0
          const isProfit = unrealizedPnL >= 0

          return {
            ...holding,
            currentPrice,
            currentValue,
            costBasis,
            unrealizedPnL,
            unrealizedPnLPercent,
            isProfit,
          }
        })

        setHoldings(updatedHoldings)
        setRealizedLosses(userRealized)
      } catch (error) {
        console.error('Failed to load portfolio data:', error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [user?.uid])


  // ── Derived: filtered + searched + sorted holdings ───────────
  // useMemo ensures this only recomputes when dependencies change
  // NOT on every render — this is a key performance optimization
  const filteredHoldings = useMemo(() => {
    let result = [...holdings]

    // 1. Filter by gainer/loser
    if (activeFilter === FILTER_OPTIONS.GAINERS) {
      result = result.filter(h => h.isProfit)
    } else if (activeFilter === FILTER_OPTIONS.LOSERS) {
      result = result.filter(h => !h.isProfit)
    }

    // 2. Search by name or symbol
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        h => h.name.toLowerCase().includes(q) || h.symbol.toLowerCase().includes(q)
      )
    }

    // 3. Sort
    return sortHoldings(result, sortConfig.key, sortConfig.direction)
  }, [holdings, activeFilter, searchQuery, sortConfig])

  // ── Derived: portfolio summary metrics ───────────────────────
  const summary = useMemo(() => {
    return calcPortfolioSummary(holdings, taxJurisdiction, annualIncome)
  }, [holdings, taxJurisdiction, annualIncome])

  // ── Toggle sort (click same column → reverse direction) ──────
  const handleSort = useCallback((key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc',
    }))
  }, [])

  // ── Execute Harvest Action ─────────────────────────────────
  const executeHarvest = useCallback(async (selectedHoldings) => {
    const uid = user?.uid || 'demo-user-id'
    
    const rates = taxJurisdiction === 'IN'
      ? { shortTerm: 0.30, longTerm: 0.30 }
      : getUSTaxRates(annualIncome)

    const harvestedIds = new Set(selectedHoldings.map(h => h.id))

    // Create realized loss records
    const newRealizedRecords = selectedHoldings.map(holding => {
      const shortTermLoss = Math.abs(holding.unrealizedPnL) *
        (holding.shortTermQty / holding.quantity)
      const longTermLoss = Math.abs(holding.unrealizedPnL) *
        (holding.longTermQty / holding.quantity)

      const stSavings = taxJurisdiction === 'IN' ? 0 : shortTermLoss * rates.shortTerm
      const ltSavings = taxJurisdiction === 'IN' ? 0 : longTermLoss * rates.longTerm
      const taxSaved = stSavings + ltSavings

      return {
        id: `${holding.id}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        symbol: holding.symbol,
        name: holding.name,
        logo: holding.logo,
        quantitySold: holding.quantity,
        salePrice: holding.currentPrice,
        avgBuyPrice: holding.avgBuyPrice,
        realizedPnL: holding.unrealizedPnL,
        realizedPnLPercent: holding.unrealizedPnLPercent,
        taxSaved,
        harvestedAt: new Date().toISOString(),
      }
    })

    // Filter out harvested holdings
    const updatedHoldings = holdings.filter(h => !harvestedIds.has(h.id))
    const updatedRealized = [...newRealizedRecords, ...realizedLosses]

    setHoldings(updatedHoldings)
    setRealizedLosses(updatedRealized)

    // Save to Firestore / LocalStorage
    await Promise.all([
      saveUserHoldings(uid, updatedHoldings),
      saveRealizedLosses(uid, updatedRealized),
    ])

    return newRealizedRecords
  }, [holdings, realizedLosses, user?.uid, taxJurisdiction, annualIncome])

  const value = {
    holdings,
    filteredHoldings,
    realizedLosses,
    summary,
    loading,
    searchQuery,
    activeFilter,
    sortConfig,
    taxJurisdiction,
    annualIncome,
    setSearchQuery,
    setActiveFilter,
    handleSort,
    setHoldings,
    setTaxJurisdiction,
    setAnnualIncome,
    executeHarvest,
  }

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  )
}

