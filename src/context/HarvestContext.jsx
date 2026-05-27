// ─── HarvestContext ───────────────────────────────────────────
// Tracks which assets the user has selected for tax loss harvesting.
//
// WHAT IT PROVIDES:
//   harvestList       → array of holding objects selected for harvest
//   harvestIds        → Set of ids for O(1) membership checks
//   totalSavings      → estimated tax savings from current harvest list
//   addToHarvest()    → add a holding to the harvest list
//   removeFromHarvest() → remove a holding
//   clearHarvest()    → clear all selections
//   isHarvested()     → check if a holding is already in the list

import { createContext, useState, useMemo, useCallback } from 'react'
import toast from 'react-hot-toast'
import { calcHarvestSavings } from '../utils/taxCalculator'
import { usePortfolio } from '../hooks/usePortfolio'

export const HarvestContext = createContext(null)

export const HarvestProvider = ({ children }) => {
  const [harvestList, setHarvestList] = useState([])
  const { taxJurisdiction, annualIncome } = usePortfolio()

  // ── Set of harvested IDs for fast O(1) lookup ─────────────
  // Avoids .find() on every row render
  const harvestIds = useMemo(
    () => new Set(harvestList.map(h => h.id)),
    [harvestList]
  )

  // ── Computed tax savings ───────────────────────────────────
  const totalSavings = useMemo(
    () => calcHarvestSavings(harvestList, taxJurisdiction, annualIncome),
    [harvestList, taxJurisdiction, annualIncome]
  )

  // ── Add a holding to the harvest list ─────────────────────
  const addToHarvest = useCallback((holding) => {
    if (holding.isProfit) {
      toast.error('Only loss positions can be harvested for tax savings.')
      return
    }
    setHarvestList(prev => {
      if (prev.some(h => h.id === holding.id)) return prev // already in list
      toast.success(`${holding.symbol} added to harvest list.`)
      return [...prev, holding]
    })
  }, [])

  // ── Remove a holding ──────────────────────────────────────
  const removeFromHarvest = useCallback((holdingId) => {
    setHarvestList(prev => {
      const removed = prev.find(h => h.id === holdingId)
      if (removed) toast(`${removed.symbol} removed from harvest list.`, { icon: '🗑️' })
      return prev.filter(h => h.id !== holdingId)
    })
  }, [])

  // ── Toggle (add if absent, remove if present) ─────────────
  const toggleHarvest = useCallback((holding) => {
    if (harvestIds.has(holding.id)) {
      removeFromHarvest(holding.id)
    } else {
      addToHarvest(holding)
    }
  }, [harvestIds, addToHarvest, removeFromHarvest])

  // ── Clear all ─────────────────────────────────────────────
  const clearHarvest = useCallback(() => {
    setHarvestList([])
    toast('Harvest list cleared.', { icon: '🧹' })
  }, [])

  // ── Check membership ──────────────────────────────────────
  const isHarvested = useCallback((id) => harvestIds.has(id), [harvestIds])

  const value = {
    harvestList,
    harvestIds,
    totalSavings,
    addToHarvest,
    removeFromHarvest,
    toggleHarvest,
    clearHarvest,
    isHarvested,
    harvestCount: harvestList.length,
  }

  return (
    <HarvestContext.Provider value={value}>
      {children}
    </HarvestContext.Provider>
  )
}
