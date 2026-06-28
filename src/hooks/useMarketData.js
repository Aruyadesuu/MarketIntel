/**
 * hooks/useMarketData.js
 * Custom hook untuk mengambil dan memperbarui data pasar secara berkala.
 * Sesuai FR-01: "diperbarui setiap 1-4 jam sekali atau harian saat penutupan market"
 * Di development mode: refresh setiap 5 detik untuk demo.
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import { fetchMarketSummary, fetchWhaleActivity, fetchCOTData } from '../services/marketService'
import { calcCompositeScore } from '../lib/fearGreed'

const REFRESH_INTERVAL_MS = 5_000  // 5 detik untuk demo. Production: 3_600_000 (1 jam)

export function useMarketData() {
  const [assets, setAssets] = useState([])
  const [whaleActivity, setWhaleActivity] = useState([])
  const [cotData, setCotData] = useState([])
  const [compositeScore, setCompositeScore] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const intervalRef = useRef(null)

  const loadData = useCallback(async (isInitial = false) => {
    try {
      if (isInitial) setLoading(true)

      const [marketData, whaleData, cot] = await Promise.all([
        fetchMarketSummary(),
        fetchWhaleActivity({ limit: 10 }),
        fetchCOTData(),
      ])

      setAssets(marketData)
      setWhaleActivity(whaleData)
      setCotData(cot)
      setCompositeScore(calcCompositeScore(marketData))
      setLastUpdated(new Date())
      setError(null)
    } catch (err) {
      setError(err.message || 'Gagal memuat data')
    } finally {
      if (isInitial) setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData(true)
    intervalRef.current = setInterval(() => loadData(false), REFRESH_INTERVAL_MS)
    return () => clearInterval(intervalRef.current)
  }, [loadData])

  return { assets, whaleActivity, cotData, compositeScore, loading, error, lastUpdated, refresh: () => loadData(true) }
}
