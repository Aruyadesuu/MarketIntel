/**
 * services/marketService.js
 * Lapisan pengambilan data — Hybrid (Live API + Mock Fallback)
 */

import { calcFearGreedScore, getSentimentLevel } from '../lib/fearGreed'
import { classifyWhaleTransaction } from '../lib/whaleDetection'

const API_BASE = import.meta.env.VITE_API_URL || ''

const MOCK_ASSETS = [
  { id: 'idr', name: 'IDR/USD', symbol: '$', icon: '🇮🇩', type: 'forex',
    price: 0.000063, change: -0.8, rsi: 42, atrPercent: 1.2, volumeRatio: 0.85 },
  { id: 'gold', name: 'Gold', symbol: '$', icon: '🥇', type: 'commodity',
    price: 3342.10, change: 1.2, rsi: 61, atrPercent: 0.9, volumeRatio: 1.3 },
  { id: 'oil', name: 'Crude Oil', symbol: '$', icon: '🛢', type: 'commodity',
    price: 74.85, change: -0.4, rsi: 48, atrPercent: 2.1, volumeRatio: 0.95 },
  { id: 'btc', name: 'Bitcoin', symbol: '$', icon: '₿', type: 'crypto',
    price: 107420, change: 3.1, rsi: 72, atrPercent: 3.5, volumeRatio: 1.65 },
  { id: 'eth', name: 'Ethereum', symbol: '$', icon: 'Ξ', type: 'crypto',
    price: 2891.50, change: 2.4, rsi: 65, atrPercent: 2.8, volumeRatio: 1.4 },
]

const MOCK_WHALE_TXNS = [
  { id: 'w1', time: '14:22', asset: 'BTC', amountUSD: 8_200_000, volume: '76.4 BTC',
    from: 'Cold Wallet 0x3a4f...', to: 'Binance', txHash: '0xabc...def' },
  { id: 'w2', time: '13:58', asset: 'ETH', amountUSD: 3_100_000, volume: '1,072 ETH',
    from: 'Coinbase', to: 'Cold Wallet 0x8f2b...', txHash: '0xbcd...ef0' },
  { id: 'w3', time: '13:41', asset: 'BTC', amountUSD: 12_500_000, volume: '116.3 BTC',
    from: 'Unknown Wallet 0x9c1a...', to: 'OKX', txHash: '0xcde...f01' },
  { id: 'w4', time: '12:55', asset: 'ETH', amountUSD: 5_700_000, volume: '1,972 ETH',
    from: 'Kraken', to: 'Cold Wallet 0x2c7d...', txHash: '0xdef...012' },
  { id: 'w5', time: '12:10', asset: 'BTC', amountUSD: 2_300_000, volume: '21.4 BTC',
    from: 'Cold Wallet 0x7b5e...', to: 'Bitfinex', txHash: '0xef0...123' },
  { id: 'w6', time: '11:34', asset: 'ETH', amountUSD: 7_800_000, volume: '2,697 ETH',
    from: 'Unknown Wallet 0x4a8c...', to: 'Binance', txHash: '0xf01...234' },
]

const MOCK_COT = [
  { asset: 'IDR/USD', longPct: 38, shortPct: 62, netChange: -3.2 },
  { asset: 'Gold',    longPct: 71, shortPct: 29, netChange: +5.1 },
  { asset: 'Crude Oil', longPct: 52, shortPct: 48, netChange: -1.4 },
]

function addJitter(value, maxPctChange = 0.002) {
  return value * (1 + (Math.random() - 0.5) * maxPctChange)
}

export async function fetchMarketSummary() {
  await new Promise(r => setTimeout(r, 300))

  return MOCK_ASSETS.map(asset => {
    const rsi = Math.max(15, Math.min(95, asset.rsi + (Math.random() - 0.5) * 3))
    const score = calcFearGreedScore({
      rsi,
      atrPercent: asset.atrPercent,
      volumeRatio: asset.volumeRatio,
    })
    const sentiment = getSentimentLevel(score)

    return {
      ...asset,
      price: addJitter(asset.price),
      change: +(asset.change + (Math.random() - 0.5) * 0.1).toFixed(2),
      rsi: +rsi.toFixed(1),
      fearGreedScore: score,
      sentiment,
      updatedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    }
  })
}

export async function fetchAssetSentiment(assetId) {
  await new Promise(r => setTimeout(r, 200))

  const asset = MOCK_ASSETS.find(a => a.id === assetId)
  if (!asset) throw new Error(`Asset ${assetId} tidak ditemukan`)

  const history = Array.from({ length: 30 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (29 - i))
    const rsi = Math.max(20, Math.min(90, asset.rsi + (Math.random() - 0.5) * 20))
    const score = calcFearGreedScore({
      rsi,
      atrPercent: asset.atrPercent * (0.8 + Math.random() * 0.4),
      volumeRatio: asset.volumeRatio * (0.7 + Math.random() * 0.6),
    })
    return {
      date: date.toISOString().slice(0, 10),
      score,
      rsi: +rsi.toFixed(1),
      sentiment: getSentimentLevel(score).label,
    }
  })

  return { assetId, history }
}

const KNOWN_EXCHANGE_WALLETS = {
  btc: [
    { label: 'Binance',  address: '34xp4vRoCGJym3xR7yCVPFHoCNxv4Twseo' },
    { label: 'Coinbase', address: '3Cbq7aT1tY8kMxWLBkCQFKU4XU3KFnFMmj' },
  ],
  eth: [
    { label: 'Binance',  address: '0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE' },
    { label: 'Coinbase', address: '0x71660c4005BA85c37ccec55d0C4493E66Fe775d3' },
  ]
}

export async function fetchBTCWhales(minBTC = 10) {
  const wallets = KNOWN_EXCHANGE_WALLETS.btc
  const results = []

  for (const wallet of wallets) {
    const res = await fetch(`https://mempool.space/api/address/${wallet.address}/txs`)
    const txs = await res.json()

    for (const tx of txs.slice(0, 5)) {
      const totalOut = tx.vout.reduce((s, v) => s + v.value, 0) / 1e8
      if (totalOut >= minBTC) {
        results.push({
          id: tx.txid,
          asset: 'BTC',
          volume: `${totalOut.toFixed(2)} BTC`,
          amountUSD: totalOut * 107000,
          from: wallet.label,
          to: 'Unknown Wallet',
          action: classifyWhaleTransaction(wallet.label, 'Cold Wallet'),
          txHash: tx.txid,
          time: new Date(tx.status.block_time * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        })
      }
    }
  }
  return results
}

export async function fetchETHWhales(minETH = 100) {
  const key = import.meta.env.VITE_ETHERSCAN_API_KEY
  const wallets = KNOWN_EXCHANGE_WALLETS.eth
  const results = []

  if (!key) return [] // Cegah error jika API Key belum dipasang di .env

  for (const wallet of wallets) {
    const res = await fetch(
      `https://api.etherscan.io/api?module=account&action=txlist&address=${wallet.address}&sort=desc&page=1&offset=10&apikey=${key}`
    )
    const data = await res.json()

    for (const tx of (data.result || [])) {
      const ethValue = parseInt(tx.value) / 1e18
      if (ethValue >= minETH) {
        results.push({
          id: tx.hash,
          asset: 'ETH',
          volume: `${ethValue.toFixed(1)} ETH`,
          amountUSD: ethValue * 2900,
          from: wallet.label,
          to: tx.to?.slice(0, 8) + '...',
          action: classifyWhaleTransaction(wallet.label, tx.to),
          txHash: tx.hash,
          time: new Date(tx.timeStamp * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        })
      }
    }
  }
  return results
}

export async function fetchCOTData() {
  await new Promise(r => setTimeout(r, 200))
  return MOCK_COT
}

/**
 * ============================================================================
 * FUNGSI PENJAHIT YANG LUPA DIBUAT SAMA CLAUDE (MASTER WHALE FETCHER)
 * ============================================================================
 */
export async function fetchWhaleActivity({ limit = 10 } = {}) {
  try {
    // Menjalankan penarikan Live BTC & Live ETH secara bersamaan (paralel)
    const [liveBTC, liveETH] = await Promise.all([
      fetchBTCWhales(10).catch(() => []),
      fetchETHWhales(100).catch(() => [])
    ])

    const combinedLive = [...liveBTC, ...liveETH]

    // Jika berhasil mendapatkan data live dari blockchain:
    if (combinedLive.length > 0) {
      return combinedLive.slice(0, limit)
    }

    // Jika gagal/koneksi diblokir CORS, gunakan data MOCK yang sudah disesuaikan formatnya
    return MOCK_WHALE_TXNS.map(tx => ({
      ...tx,
      action: classifyWhaleTransaction(tx.from, tx.to)
    })).slice(0, limit)

  } catch (err) {
    console.warn("Live fetch gagal, beralih ke Mock:", err)
    return MOCK_WHALE_TXNS.map(tx => ({
      ...tx,
      action: classifyWhaleTransaction(tx.from, tx.to)
    })).slice(0, limit)
  }
}