/**
 * FR-02: Whale & Institutional Flow Tracker
 * Logika deteksi transaksi whale on-chain (BTC, ETH)
 * dan proksi institusional (COT) untuk Forex & Komoditas.
 */

// Wallet pattern yang diketahui (simulasi — production: pakai DB/API whitelist)
const KNOWN_EXCHANGE_PATTERNS = [
  'binance', 'coinbase', 'okx', 'kraken', 'bitfinex', 'bybit', 'huobi',
  'kucoin', 'gate.io', 'gemini', 'bitstamp',
]

const COLD_WALLET_PATTERNS = ['cold wallet', 'unknown wallet', 'personal', '0x']

/**
 * Klasifikasikan transaksi whale sebagai BUY (akumulasi) atau SELL (distribusi)
 *
 * Logika:
 * - Dari exchange → wallet pribadi/cold = BUY (akumulasi, keluar dari exchange)
 * - Dari wallet pribadi/cold → exchange = SELL (distribusi, masuk ke exchange)
 *
 * @param {string} from - Label/address pengirim
 * @param {string} to   - Label/address penerima
 * @returns {'buy' | 'sell' | 'transfer'}
 */
export function classifyWhaleTransaction(from, to) {
  const fromLower = from.toLowerCase()
  const toLower = to.toLowerCase()

  const fromIsExchange = KNOWN_EXCHANGE_PATTERNS.some(p => fromLower.includes(p))
  const toIsExchange   = KNOWN_EXCHANGE_PATTERNS.some(p => toLower.includes(p))
  const fromIsCold     = COLD_WALLET_PATTERNS.some(p => fromLower.includes(p))
  const toIsCold       = COLD_WALLET_PATTERNS.some(p => toLower.includes(p))

  if (fromIsExchange && (toIsCold || !toIsExchange)) return 'buy'   // Exchange → Cold = akumulasi
  if ((fromIsCold || !fromIsExchange) && toIsExchange) return 'sell' // Cold → Exchange = distribusi
  return 'transfer' // Antar exchange atau tidak teridentifikasi
}

/**
 * Filter transaksi di atas ambang batas minimum
 * Default threshold: $1,000,000 USD
 */
export function isWhaleTransaction(amountUSD, threshold = 1_000_000) {
  return amountUSD >= threshold
}

/**
 * Hitung net flow (akumulasi vs distribusi) dalam periode tertentu
 * @param {Array} transactions - Array transaksi yang sudah diklasifikasikan
 * @returns {{ netFlow: number, buyVol: number, sellVol: number, signal: string }}
 */
export function calcNetFlow(transactions) {
  let buyVol = 0
  let sellVol = 0

  transactions.forEach(tx => {
    if (tx.action === 'buy') buyVol += tx.amountUSD
    else if (tx.action === 'sell') sellVol += tx.amountUSD
  })

  const netFlow = buyVol - sellVol
  const signal = netFlow > 0
    ? 'Akumulasi Dominan 🐋'
    : netFlow < 0
    ? 'Distribusi Dominan ⚠️'
    : 'Seimbang'

  return { netFlow, buyVol, sellVol, signal }
}

/**
 * Interpretasi data COT (Commitment of Traders) untuk Forex & Komoditas
 * COT dirilis mingguan oleh CFTC — sumber: https://www.cftc.gov/MarketReports/CommitmentsofTraders/
 *
 * @param {number} longPct - Persentase posisi long institusional (0-100)
 * @returns {{ sentiment: string, color: string, bg: string, textColor: string }}
 */
export function interpretCOT(longPct) {
  if (longPct >= 70) return { sentiment: 'Bullish Kuat',  color: '#008300', bg: '#eaf3de', textColor: '#173404' }
  if (longPct >= 55) return { sentiment: 'Bullish',        color: '#0ca30c', bg: '#eaf3de', textColor: '#3b6d11' }
  if (longPct >= 45) return { sentiment: 'Netral',         color: '#898781', bg: '#f1efe8', textColor: '#5f5e5a' }
  if (longPct >= 30) return { sentiment: 'Bearish',        color: '#ec835a', bg: '#faece7', textColor: '#993c1d' }
  return { sentiment: 'Bearish Kuat', color: '#d03b3b', bg: '#fcebeb', textColor: '#a32d2d' }
}
