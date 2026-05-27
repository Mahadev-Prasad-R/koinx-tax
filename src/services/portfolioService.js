// ─── Portfolio & Firestore Database Service ────────────────────
// Handles all database read/write operations for user portfolios.
// If Firebase is in Sandbox mode, automatically simulates Firestore in localStorage.

import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from './firebase'

// Check if Firebase is configured with real keys
const isFirebaseConfigured =
  import.meta.env.VITE_FIREBASE_API_KEY &&
  import.meta.env.VITE_FIREBASE_API_KEY !== 'your_api_key_here'

// ─── Generate Dynamic Portfolio from live CoinGecko markets API ───
export const generateDynamicPortfolio = async () => {
  try {
    const response = await fetch(
      'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=8&page=1&sparkline=false'
    )
    if (!response.ok) throw new Error('API response not ok')
    const coins = await response.json()

    return coins.map((coin, index) => {
      const currentPrice = coin.current_price
      // Alternate gainers and losers to create a rich mix for the dashboard
      const isLoss = index % 2 === 0
      const avgBuyPrice = isLoss ? currentPrice * 1.30 : currentPrice * 0.75
      
      // Calculate quantity to give a balanced portfolio (approx $3,000 value per coin)
      const targetValue = 3000
      const quantity = targetValue / currentPrice
      const costBasis = quantity * avgBuyPrice

      // Allocate short-term vs long-term quantities
      const shortTermQty = isLoss ? quantity : quantity * 0.5
      const longTermQty = isLoss ? 0 : quantity * 0.5

      return {
        id: coin.id,
        symbol: coin.symbol.toUpperCase(),
        name: coin.name,
        logo: coin.image,
        quantity,
        avgBuyPrice,
        currentPrice,
        costBasis,
        shortTermQty,
        longTermQty,
      }
    })
  } catch (error) {
    console.warn('Failed to generate dynamic portfolio from API, using fallback:', error)
    // Safety inline fallback parameters to protect against API rate-limiting
    const fallbackList = [
      { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin', logo: 'https://assets.coingecko.com/coins/images/1/thumb/bitcoin.png', quantity: 0.5, avgBuyPrice: 42000, currentPrice: 65000 },
      { id: 'ethereum', symbol: 'ETH', name: 'Ethereum', logo: 'https://assets.coingecko.com/coins/images/279/thumb/ethereum.png', quantity: 3.5, avgBuyPrice: 2400, currentPrice: 3500 },
      { id: 'solana', symbol: 'SOL', name: 'Solana', logo: 'https://assets.coingecko.com/coins/images/4128/thumb/solana.png', quantity: 35, avgBuyPrice: 180, currentPrice: 140 },
      { id: 'cardano', symbol: 'ADA', name: 'Cardano', logo: 'https://assets.coingecko.com/coins/images/975/thumb/cardano.png', quantity: 7000, avgBuyPrice: 0.65, currentPrice: 0.45 },
      { id: 'polkadot', symbol: 'DOT', name: 'Polkadot', logo: 'https://assets.coingecko.com/coins/images/12171/thumb/polkadot.png', quantity: 500, avgBuyPrice: 22.0, currentPrice: 8.0 },
      { id: 'avalanche-2', symbol: 'AVAX', name: 'Avalanche', logo: 'https://assets.coingecko.com/coins/images/12559/thumb/Avalanche_Circle_RedWhite_Trans.png', quantity: 45, avgBuyPrice: 45, currentPrice: 35 }
    ]
    return fallbackList.map(item => ({
      ...item,
      costBasis: item.quantity * item.avgBuyPrice,
      shortTermQty: item.quantity * 0.6,
      longTermQty: item.quantity * 0.4
    }))
  }
}

// ─── Fetch User Holdings ─────────────────────────────────────
export const fetchUserHoldings = async (uid) => {
  if (!isFirebaseConfigured) {
    await new Promise(resolve => setTimeout(resolve, 600)) // simulate delay
    const localData = localStorage.getItem(`koinx_holdings_${uid}`)
    if (localData) {
      return JSON.parse(localData)
    }
    // Generate dynamic initial portfolio from API and save
    const initialPortfolio = await generateDynamicPortfolio()
    localStorage.setItem(`koinx_holdings_${uid}`, JSON.stringify(initialPortfolio))
    return initialPortfolio
  }

  try {
    const docRef = doc(db, 'users', uid, 'portfolio', 'holdings')
    const docSnap = await getDoc(docRef)
    if (docSnap.exists()) {
      return docSnap.data().holdings || []
    }
    // Initialize user holdings with seed data generated from API
    const initialPortfolio = await generateDynamicPortfolio()
    await setDoc(docRef, { holdings: initialPortfolio })
    return initialPortfolio
  } catch (error) {
    console.error('Error fetching holdings from Firestore:', error)
    const initialPortfolio = await generateDynamicPortfolio()
    return initialPortfolio
  }
}

// ─── Save User Holdings ──────────────────────────────────────
export const saveUserHoldings = async (uid, holdings) => {
  if (!isFirebaseConfigured) {
    localStorage.setItem(`koinx_holdings_${uid}`, JSON.stringify(holdings))
    return true
  }

  try {
    const docRef = doc(db, 'users', uid, 'portfolio', 'holdings')
    await setDoc(docRef, { holdings })
    return true
  } catch (error) {
    console.error('Error saving holdings to Firestore:', error)
    return false
  }
}

// ─── Fetch Active Harvest Selections ─────────────────────────
export const fetchHarvestSelections = async (uid) => {
  if (!isFirebaseConfigured) {
    const localData = localStorage.getItem(`koinx_harvest_${uid}`)
    return localData ? JSON.parse(localData) : []
  }

  try {
    const docRef = doc(db, 'users', uid, 'portfolio', 'harvest')
    const docSnap = await getDoc(docRef)
    return docSnap.exists() ? docSnap.data().selectedIds || [] : []
  } catch (error) {
    console.error('Error fetching harvest selections from Firestore:', error)
    return []
  }
}

// ─── Save Active Harvest Selections ─────────────────────────
export const saveHarvestSelections = async (uid, selectedIds) => {
  if (!isFirebaseConfigured) {
    localStorage.setItem(`koinx_harvest_${uid}`, JSON.stringify(selectedIds))
    return true
  }

  try {
    const docRef = doc(db, 'users', uid, 'portfolio', 'harvest')
    await setDoc(docRef, { selectedIds })
    return true
  } catch (error) {
    console.error('Error saving harvest selections to Firestore:', error)
    return false
  }
}

// ─── Fetch Realized Losses ───────────────────────────────────
export const fetchRealizedLosses = async (uid) => {
  if (!isFirebaseConfigured) {
    const localData = localStorage.getItem(`koinx_realized_${uid}`)
    return localData ? JSON.parse(localData) : []
  }

  try {
    const docRef = doc(db, 'users', uid, 'portfolio', 'realized')
    const docSnap = await getDoc(docRef)
    return docSnap.exists() ? docSnap.data().realizedLosses || [] : []
  } catch (error) {
    console.error('Error fetching realized losses from Firestore:', error)
    return []
  }
}

// ─── Save Realized Losses ────────────────────────────────────
export const saveRealizedLosses = async (uid, losses) => {
  if (!isFirebaseConfigured) {
    localStorage.setItem(`koinx_realized_${uid}`, JSON.stringify(losses))
    return true
  }

  try {
    const docRef = doc(db, 'users', uid, 'portfolio', 'realized')
    await setDoc(docRef, { realizedLosses: losses })
    return true
  } catch (error) {
    console.error('Error saving realized losses to Firestore:', error)
    return false
  }
}

