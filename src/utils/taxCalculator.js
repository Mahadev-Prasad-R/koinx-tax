// ─── Calculate US Federal VDA Tax Brackets (Simplified 2024) ────
export const getUSTaxRates = (income) => {
  if (income <= 11600)   return { shortTerm: 0.10, longTerm: 0.00 }
  if (income <= 47150)   return { shortTerm: 0.12, longTerm: 0.00 }
  if (income <= 100525)  return { shortTerm: 0.22, longTerm: 0.15 }
  if (income <= 191950)  return { shortTerm: 0.24, longTerm: 0.15 }
  if (income <= 243725)  return { shortTerm: 0.32, longTerm: 0.15 }
  if (income <= 609350)  return { shortTerm: 0.35, longTerm: 0.15 }
  return { shortTerm: 0.37, longTerm: 0.20 }
}

// ─── Calculate Total Portfolio Value ─────────────────────────
export const calcPortfolioValue = (holdings) => {
  return holdings.reduce((sum, h) => sum + h.currentValue, 0)
}

// ─── Calculate Total Cost Basis ───────────────────────────────
export const calcTotalCostBasis = (holdings) => {
  return holdings.reduce((sum, h) => sum + h.costBasis, 0)
}

// ─── Calculate Total Unrealized PnL ──────────────────────────
export const calcTotalUnrealizedPnL = (holdings) => {
  return holdings.reduce((sum, h) => sum + h.unrealizedPnL, 0)
}

// ─── Calculate Tax Liability from Gains ───────────────────────
// Computes tax owed on all profitable positions
export const calcTaxLiability = (holdings, jurisdiction = 'US', income = 75000) => {
  const rates = jurisdiction === 'IN'
    ? { shortTerm: 0.30, longTerm: 0.30 }
    : getUSTaxRates(income)

  return holdings.reduce((total, holding) => {
    if (!holding.isProfit) return total // Losses don't incur tax

    const shortTermGain = holding.unrealizedPnL * (holding.shortTermQty / holding.quantity)
    const longTermGain = holding.unrealizedPnL * (holding.longTermQty / holding.quantity)

    const stTax = shortTermGain * rates.shortTerm
    const ltTax = longTermGain * rates.longTerm

    return total + stTax + ltTax
  }, 0)
}

// ─── Estimate Tax Savings from Harvesting ────────────────────
export const calcHarvestSavings = (harvestList, jurisdiction = 'US', income = 75000) => {
  if (jurisdiction === 'IN') return 0 // Offsets disallowed under VDA rules Section 115BBH

  const rates = getUSTaxRates(income)
  return harvestList.reduce((total, holding) => {
    if (holding.isProfit) return total // Only losses save tax

    const shortTermLoss = Math.abs(holding.unrealizedPnL) *
      (holding.shortTermQty / holding.quantity)
    const longTermLoss = Math.abs(holding.unrealizedPnL) *
      (holding.longTermQty / holding.quantity)

    const stSavings = shortTermLoss * rates.shortTerm
    const ltSavings = longTermLoss * rates.longTerm

    return total + stSavings + ltSavings
  }, 0)
}

// ─── Calculate Effective Tax Rate ────────────────────────────
export const calcEffectiveTaxRate = (holdings, jurisdiction = 'US', income = 75000) => {
  const totalValue = calcPortfolioValue(holdings)
  if (totalValue === 0) return 0

  const rates = jurisdiction === 'IN'
    ? { shortTerm: 0.30, longTerm: 0.30 }
    : getUSTaxRates(income)

  const weightedRate = holdings.reduce((sum, h) => {
    const rate = h.longTermQty > h.quantity / 2
      ? rates.longTerm
      : rates.shortTerm
    return sum + (h.currentValue / totalValue) * rate
  }, 0)

  return weightedRate
}

// ─── Get Harvest Opportunities ───────────────────────────────
export const getHarvestOpportunities = (holdings) => {
  return holdings
    .filter(h => !h.isProfit)
    .sort((a, b) => a.unrealizedPnL - b.unrealizedPnL) // Biggest losses first
}

// ─── Calculate Portfolio Summary ─────────────────────────────
export const calcPortfolioSummary = (holdings, jurisdiction = 'US', income = 75000) => {
  const totalValue     = calcPortfolioValue(holdings)
  const totalCost      = calcTotalCostBasis(holdings)
  const totalPnL       = calcTotalUnrealizedPnL(holdings)
  const totalPnLPct    = totalCost > 0 ? (totalPnL / totalCost) * 100 : 0
  const opportunities  = getHarvestOpportunities(holdings)
  const totalLoss      = opportunities.reduce((s, h) => s + Math.abs(h.unrealizedPnL), 0)

  const initialTaxLiability = calcTaxLiability(holdings, jurisdiction, income)
  const estimatedTaxSavings = calcHarvestSavings(opportunities, jurisdiction, income)

  return {
    totalValue,
    totalCost,
    totalPnL,
    totalPnLPct,
    opportunityCount: opportunities.length,
    totalHarvestableLoss: totalLoss,
    initialTaxLiability,
    estimatedTaxSavings,
  }
}
