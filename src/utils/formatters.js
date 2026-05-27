// ─── Currency Formatter ───────────────────────────────────────
// Formats a number as USD currency string
// Example: formatCurrency(1234.5) → "$1,234.50"

export const formatCurrency = (value, options = {}) => {
  const { currency = 'USD', decimals = 2 } = options
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

// ─── Compact Number Formatter ─────────────────────────────────
// Formats large numbers compactly
// Example: formatCompact(1234567) → "$1.23M"

export const formatCompact = (value) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value)
}

// ─── Percentage Formatter ────────────────────────────────────
// Example: formatPercent(23.456) → "+23.46%"

export const formatPercent = (value, showSign = true) => {
  const sign = showSign && value > 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

// ─── Number with Commas ───────────────────────────────────────
// Example: formatNumber(1234567.89) → "1,234,567.89"

export const formatNumber = (value, decimals = 2) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

// ─── Crypto Quantity Formatter ────────────────────────────────
// Formats crypto amounts with appropriate precision
// Example: formatCryptoQty(0.00012345) → "0.00012345"

export const formatCryptoQty = (value) => {
  if (value >= 1) return formatNumber(value, 4)
  return value.toFixed(8).replace(/\.?0+$/, '')
}

// ─── PnL Color Class ─────────────────────────────────────────
// Returns Tailwind class based on profit/loss

export const getPnLColor = (value) => {
  if (value > 0) return 'text-profit'
  if (value < 0) return 'text-loss'
  return 'text-dark-400'
}

// ─── PnL Sign Prefix ─────────────────────────────────────────
// Returns "+" for positive, "-" is already included for negative

export const getPnLPrefix = (value) => (value > 0 ? '+' : '')

// ─── Truncate Address / String ────────────────────────────────
// Example: truncate("0xAbcDef1234567890", 6, 4) → "0xAbcD...7890"

export const truncate = (str, start = 6, end = 4) => {
  if (!str || str.length <= start + end) return str
  return `${str.slice(0, start)}...${str.slice(-end)}`
}

// ─── Debounce ─────────────────────────────────────────────────
// Delays execution of a function until after 'delay' ms of inactivity
// Used for search inputs to avoid firing on every keystroke

export const debounce = (fn, delay = 300) => {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

// ─── Sort Holdings ────────────────────────────────────────────
// Sorts an array of holdings by a given key

export const sortHoldings = (holdings, sortKey, direction = 'desc') => {
  return [...holdings].sort((a, b) => {
    const aVal = a[sortKey]
    const bVal = b[sortKey]
    if (typeof aVal === 'string') {
      return direction === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal)
    }
    return direction === 'asc' ? aVal - bVal : bVal - aVal
  })
}
