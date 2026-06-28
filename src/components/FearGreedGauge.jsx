/**
 * components/FearGreedGauge.jsx
 * Gauge visual untuk menampilkan skor Fear & Greed komposit.
 */

import { getSentimentLevel } from '../lib/fearGreed'

const LEVEL_LABELS = ['Extreme\nFear', 'Fear', 'Neutral', 'Greed', 'Extreme\nGreed']

export default function FearGreedGauge({ score, assets = [] }) {
  const sentiment = getSentimentLevel(score ?? 50)

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
        Fear &amp; Greed — Komposit
      </h3>

      {/* Big Score */}
      <div className="flex flex-col items-center mb-4">
        <div className="text-5xl font-semibold mb-1" style={{ color: sentiment.color }}>
          {score ?? '—'}
        </div>
        <span
          className="text-xs font-semibold px-3 py-1 rounded-full"
          style={{ background: sentiment.bg, color: sentiment.textColor }}
        >
          {sentiment.label}
        </span>
      </div>

      {/* Gradient Bar */}
      <div className="mb-1 relative">
        <div
          className="w-full h-2 rounded-full"
          style={{ background: 'linear-gradient(to right, #d03b3b, #ec835a, #898781, #0ca30c, #008300)' }}
        />
        {/* Needle */}
        <div
          className="absolute top-[-4px] w-0.5 h-4 rounded-full bg-gray-900 transition-all duration-500"
          style={{ left: `calc(${score ?? 50}% - 1px)` }}
        />
      </div>
      <div className="flex justify-between text-[9px] text-gray-400 mb-4">
        {LEVEL_LABELS.map(l => <span key={l}>{l.replace('\n', ' ')}</span>)}
      </div>

      {/* Per-asset mini list */}
      <div className="border-t border-gray-100 pt-3 space-y-2">
        <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium mb-2">Per Aset</p>
        {assets.map(a => {
          const s = getSentimentLevel(a.fearGreedScore)
          return (
            <div key={a.id} className="flex items-center gap-2">
              <span className="text-xs text-gray-500 w-12">{a.id.toUpperCase()}</span>
              <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${a.fearGreedScore}%`, background: s.color }}
                />
              </div>
              <span className="text-[10px] w-6 text-right font-medium" style={{ color: s.color }}>
                {a.fearGreedScore}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
