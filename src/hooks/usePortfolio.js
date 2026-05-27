// ─── usePortfolio Custom Hook ─────────────────────────────────
// The ONLY way components should access PortfolioContext.

import { useContext } from 'react'
import { PortfolioContext } from '../context/PortfolioContext'

export const usePortfolio = () => {
  const context = useContext(PortfolioContext)

  if (context === null) {
    throw new Error(
      'usePortfolio must be used inside a <PortfolioProvider>. ' +
      'Make sure PortfolioProvider wraps your component tree in App.jsx.'
    )
  }

  return context
}
