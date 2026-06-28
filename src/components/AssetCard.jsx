/**
 * components/AssetCard.jsx
 * Kartu individual untuk setiap instrumen pasar.
 * Menampilkan harga, perubahan %, dan indikator sentimen berwarna.
 */

import { TrendingUp, TrendingDown } from 'lucide-react'

export default function AssetCard({ asset, selected, onClick }) {
  const { name, icon, price, change, fearGreedScore, sentiment } = asset
  const isUp = change >= 0

  const priceFormatted = price < 0.01
    ? price.toFixed(6)
    : price < 1
    ? price.toFixed(4)
    : price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  return (
    <button
      onClick={onClick}
      className={`
        text-left p-4 rounded-xl border transition-all duration-150
        bg-white hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500
        ${selected ? 'border-blue-500 border-[1.5px] shadow-sm' : 'border-gray-200'}
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-base"
          style={{ background: sentiment?.bg }}
        >
          {icon}
        </div>
        <span
          className="text-xs font-semibold flex items-center gap-0.5 px-2 py-0.5 rounded-full"
          style={isUp
            ? { background: '#eaf3de', color: '#3b6d11' }
            : { background: '#fcebeb', color: '#a32d2d' }}
        >
          {isUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
          {isUp ? '+' : ''}{change.toFixed(2)}%
        </span>
      </div>

      {/* Name & Price */}
      <p className="text-xs text-gray-400 mb-0.5">{name}</p>
      <p className="text-lg font-semibold text-gray-900">${priceFormatted}</p>

      {/* Mini Sparkline */}
      <div className="flex items-end gap-0.5 h-6 my-2">
        {generateSparkData(change).map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-sm"
            style={{ height: `${h}%`, background: isUp ? '#0ca30c' : '#d03b3b', opacity: 0.6 + i * 0.05 }}
          />
        ))}
      </div>

      {/* Sentiment Bar */}
      <div className="mt-2">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] text-gray-400">Sentimen</span>
          <span className="text-[10px] font-semibold" style={{ color: sentiment?.color }}>
            {sentiment?.label}
          </span>
        </div>
        <div className="h-1 rounded-full bg-gray-100 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${fearGreedScore}%`, background: sentiment?.color }}
          />
        </div>
        <p className="text-[10px] text-gray-400 mt-1 text-right">RSI {fearGreedScore}</p>
      </div>
    </button>
  )
}

function generateSparkData(change) {
  const isUp = change >= 0
  const base = isUp ? [35, 40, 32, 50, 42, 60, 55, 70] : [70, 60, 65, 48, 55, 38, 42, 28]
  return base.map(v => Math.max(15, Math.min(90, v + (Math.random() - 0.5) * 8)))
}
