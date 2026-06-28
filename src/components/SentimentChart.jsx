/**
 * components/SentimentChart.jsx
 * Grafik historis Fear & Greed untuk satu aset (30 hari)
 */

import { useState, useEffect } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { fetchAssetSentiment } from '../services/marketService'
import { getSentimentLevel } from '../lib/fearGreed'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const score = payload[0]?.value
  const sentiment = getSentimentLevel(score)
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm px-3 py-2">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-sm font-semibold" style={{ color: sentiment.color }}>
        {score} — {sentiment.label}
      </p>
    </div>
  )
}

export default function SentimentChart({ assetId, assetName }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchAssetSentiment(assetId)
      .then(res => setData(res.history.map(h => ({
        date: h.date.slice(5), // MM-DD
        score: h.score,
      }))))
      .finally(() => setLoading(false))
  }, [assetId])

  if (loading) {
    return <div className="h-40 flex items-center justify-center text-sm text-gray-400">Memuat chart...</div>
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700">Histori Sentimen — {assetName}</h3>
        <span className="text-xs text-gray-400">30 hari</span>
      </div>
      <ResponsiveContainer width="100%" height={140}>
        <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
          <defs>
            <linearGradient id="sgradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2a78d6" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#2a78d6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} interval={6} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={50} stroke="#e5e7eb" strokeDasharray="4 4" />
          <Area
            type="monotone"
            dataKey="score"
            stroke="#2a78d6"
            strokeWidth={1.5}
            fill="url(#sgradient)"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
      <div className="flex justify-between text-[10px] text-gray-400 mt-1 px-1">
        <span style={{ color: '#d03b3b' }}>● Extreme Fear (0–25)</span>
        <span style={{ color: '#898781' }}>● Neutral (40–60)</span>
        <span style={{ color: '#008300' }}>● Extreme Greed (75–100)</span>
      </div>
    </div>
  )
}
