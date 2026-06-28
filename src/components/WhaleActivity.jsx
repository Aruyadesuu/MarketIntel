/**
 * components/WhaleActivity.jsx
 * FR-02: Menampilkan transaksi whale on-chain (BTC, ETH)
 * dan interpretasi COT untuk Forex & Komoditas.
 */

import { ArrowUpRight, ArrowDownLeft, ExternalLink } from 'lucide-react'
import { interpretCOT } from '../lib/whaleDetection'

export function WhaleList({ transactions, compact = false }) {
  if (!transactions.length) {
    return <p className="text-sm text-gray-400 text-center py-4">Tidak ada aktivitas whale terdeteksi</p>
  }

  return (
    <div className="space-y-2">
      {transactions.slice(0, compact ? 4 : undefined).map(tx => {
        const isBuy = tx.action === 'buy'
        return (
          <div key={tx.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
            {/* Icon */}
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: isBuy ? '#eaf3de' : '#fcebeb' }}
            >
              {isBuy
                ? <ArrowDownLeft size={14} color="#3b6d11" />
                : <ArrowUpRight size={14} color="#a32d2d" />}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-semibold text-gray-900">{tx.amountFormatted}</span>
                <span className="text-xs text-gray-400">{tx.asset} · {tx.time}</span>
              </div>
              <p className="text-xs text-gray-500 truncate mt-0.5">{tx.from} → {tx.to}</p>
            </div>

            {/* Badge */}
            <span
              className="text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
              style={isBuy
                ? { background: '#eaf3de', color: '#3b6d11' }
                : { background: '#fcebeb', color: '#a32d2d' }}
            >
              {isBuy ? 'BUY' : 'SELL'}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export function WhaleTable({ transactions }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            {['Waktu', 'Aset', 'Volume', 'Dari → Ke', 'Sinyal', 'Tx Hash'].map(h => (
              <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx, i) => {
            const isBuy = tx.action === 'buy'
            return (
              <tr key={tx.id} className={`border-b border-gray-50 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}`}>
                <td className="px-4 py-3 text-gray-500">{tx.time}</td>
                <td className="px-4 py-3 font-semibold text-gray-900">{tx.asset}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{tx.amountFormatted}</p>
                  <p className="text-xs text-gray-400">{tx.volume}</p>
                </td>
                <td className="px-4 py-3 text-xs text-gray-500 max-w-[200px]">
                  <p className="truncate">{tx.from}</p>
                  <p className="truncate text-gray-400">→ {tx.to}</p>
                </td>
                <td className="px-4 py-3">
                  <span
                    className="text-xs font-semibold px-2.5 py-1 rounded-full"
                    style={isBuy
                      ? { background: '#eaf3de', color: '#3b6d11' }
                      : { background: '#fcebeb', color: '#a32d2d' }}
                  >
                    {isBuy ? 'Akumulasi' : 'Distribusi'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <a
                    href={`https://mempool.space/tx/${tx.txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700"
                  >
                    {tx.txHash.slice(0, 10)}... <ExternalLink size={10} />
                  </a>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function COTPanel({ cotData }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <div className="flex items-start justify-between mb-1">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          COT — Posisi Institusional
        </h3>
        <span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
          Mingguan · CFTC
        </span>
      </div>
      <p className="text-xs text-gray-400 mb-4">
        Proksi untuk Forex &amp; Komoditas — Commitment of Traders Report
      </p>
      <div className="space-y-3">
        {cotData.map(c => {
          const interp = interpretCOT(c.longPct)
          const isUp = c.netChange >= 0
          return (
            <div key={c.asset}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-gray-700">{c.asset}</span>
                <div className="flex items-center gap-2">
                  <span
                    className="text-[10px]"
                    style={{ color: isUp ? '#3b6d11' : '#a32d2d' }}
                  >
                    {isUp ? '▲' : '▼'} {Math.abs(c.netChange)}%
                  </span>
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: interp.bg, color: interp.textColor }}
                  >
                    {interp.sentiment}
                  </span>
                </div>
              </div>
              <div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${c.longPct}%`, background: interp.color }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                <span>Short {c.shortPct}%</span>
                <span>Long {c.longPct}%</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
