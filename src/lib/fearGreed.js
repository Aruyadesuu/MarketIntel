/**
 * FR-01: Fear & Greed Engine
 * Kalkulasi skor sentimen berbasis RSI, volatilitas, dan volume.
 * Skala 0-100 → 5 level: Extreme Fear / Fear / Neutral / Greed / Extreme Greed
 */

export const SENTIMENT_LEVELS = [
  { min: 0,  max: 25,  label: 'Extreme Fear', color: '#d03b3b', bg: '#fcebeb', textColor: '#a32d2d' },
  { min: 25, max: 40,  label: 'Fear',          color: '#ec835a', bg: '#faece7', textColor: '#993c1d' },
  { min: 40, max: 60,  label: 'Neutral',        color: '#898781', bg: '#f1efe8', textColor: '#5f5e5a' },
  { min: 60, max: 75,  label: 'Greed',          color: '#0ca30c', bg: '#eaf3de', textColor: '#3b6d11' },
  { min: 75, max: 100, label: 'Extreme Greed',  color: '#008300', bg: '#c0dd97', textColor: '#173404' },
]

/**
 * Tentukan level sentimen dari skor RSI (0–100)
 */
export function getSentimentLevel(rsi) {
  return SENTIMENT_LEVELS.find(l => rsi >= l.min && rsi < l.max) ?? SENTIMENT_LEVELS[2]
}

/**
 * Hitung skor Fear & Greed komposit.
 * Bobot: RSI 40% + Volatility 30% + Volume momentum 30%
 *
 * @param {Object} params
 * @param {number} params.rsi         - RSI (0-100), RSI>70=greed, RSI<30=fear
 * @param {number} params.atrPercent  - ATR sebagai % harga (0-10), tinggi = fear
 * @param {number} params.volumeRatio - Volume hari ini / rata-rata 20 hari (0-3), >1 = bullish momentum
 */
export function calcFearGreedScore({ rsi, atrPercent, volumeRatio }) {
  // Normalisasi RSI langsung ke 0-100
  const rsiScore = rsi

  // ATR tinggi = fear. Skala: ATR >5% = score rendah (fear), ATR <1% = score tinggi (greed)
  const atrScore = Math.max(0, Math.min(100, 100 - (atrPercent / 5) * 100))

  // Volume momentum: ratio >1.5 = bullish (score 75+), <0.5 = bearish (score 25-)
  const volumeScore = Math.max(0, Math.min(100, (volumeRatio / 2) * 100))

  const composite = rsiScore * 0.4 + atrScore * 0.3 + volumeScore * 0.3
  return Math.round(composite)
}

/**
 * Hitung rata-rata komposit dari semua aset
 */
export function calcCompositeScore(assets) {
  const total = assets.reduce((sum, a) => sum + a.fearGreedScore, 0)
  return Math.round(total / assets.length)
}
