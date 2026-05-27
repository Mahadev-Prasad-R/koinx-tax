// ─── useHarvest Custom Hook ───────────────────────────────────
// The ONLY way components should access HarvestContext.

import { useContext } from 'react'
import { HarvestContext } from '../context/HarvestContext'

export const useHarvest = () => {
  const context = useContext(HarvestContext)

  if (context === null) {
    throw new Error(
      'useHarvest must be used inside a <HarvestProvider>. ' +
      'Make sure HarvestProvider wraps your component tree in App.jsx.'
    )
  }

  return context
}
