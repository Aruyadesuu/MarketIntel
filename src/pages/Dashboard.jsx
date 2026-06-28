/**
 * pages/Dashboard.jsx
 * Halaman utama MarketIntel — menggabungkan semua komponen.
 * Sesuai FR-01 (Sentimen) dan FR-02 (Whale Tracker).
 */

import { useState } from 'react'
import { RefreshCw, Activity } from 'lucide-react'
import { useMarketData } from '../hooks/useMarketData'
import AssetCard from '../components/AssetCard'
import FearGreedGauge from '../components/FearGreedGauge'
import { WhaleList, WhaleTable, COTPanel } from '../components/WhaleActivity'
import SentimentChart from '../components/SentimentChart'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'sentiment', label: 'Sentimen' },
  { id: 'whale', label: 'Whale Activity' },
]

export default function Dashboard() {
  const { assets, whaleActivity, cotData, compositeScore, loading, error, lastUpdated, refresh } = useMarketData()
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedAsset, setSelectedAsset] = useState(null)

  const selectedAssetData = assets.find(a => a.id === selectedAsset)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white font-semibold mx-auto mb-3">MI</div>
          <p className="text-sm text-gray-500">Memuat data pasar...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-500 mb-3">Gagal memuat: {error}</p>
          <button onClick={refresh} className="text-sm text-blue-600 hover:underline">Coba lagi</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Header ─────────────────────────────────── */}
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white text-sm font-semibold">
            MI
          </div>
          <div>
            <h1 className="text-base font-semibold text-gray-900 leading-none">MarketIntel</h1>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Market &amp; Whale Analytics</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-gray-400 bg-gray-100 px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            {lastUpdated
              ? `Diperbarui ${lastUpdated.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`
              : 'Memuat...'}
          </div>
          <button
            onClick={refresh}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
            title="Refresh data"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </header>

      {/* ── Tabs ───────────────────────────────────── */}
      <nav className="bg-white border-b border-gray-200 px-6">
        <div className="flex gap-0">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm transition-colors border-b-2 -mb-px ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600 font-medium'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* ── Content ────────────────────────────────── */}
      <main className="max-w-6xl mx-auto px-6 py-5 space-y-5">

        {/* ═══ OVERVIEW TAB ═══ */}
        {activeTab === 'overview' && (
          <>
            {/* Asset Grid */}
            <section>
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Instrumen Pasar
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {assets.map(asset => (
                  <AssetCard
                    key={asset.id}
                    asset={asset}
                    selected={selectedAsset === asset.id}
                    onClick={() => setSelectedAsset(prev => prev === asset.id ? null : asset.id)}
                  />
                ))}
              </div>
            </section>

            {/* Conditional: detail chart jika kartu dipilih */}
            {selectedAssetData && (
              <SentimentChart assetId={selectedAssetData.id} assetName={selectedAssetData.name} />
            )}

            {/* Bottom 2-column */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <FearGreedGauge score={compositeScore} assets={assets} />

              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Activity size={14} className="text-gray-400" />
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Aktivitas Whale Terbaru
                  </h3>
                </div>
                <WhaleList transactions={whaleActivity} compact />
              </div>
            </div>
          </>
        )}

        {/* ═══ SENTIMENT TAB ═══ */}
        {activeTab === 'sentiment' && (
          <>
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              Breakdown Sentimen per Aset
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-5">
              {assets.map(asset => {
                const s = asset.sentiment
                return (
                  <div key={asset.id} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
                    <div className="text-2xl mb-2">{asset.icon}</div>
                    <p className="text-xs text-gray-500 font-medium mb-1">{asset.name}</p>
                    <p className="text-3xl font-semibold mb-1" style={{ color: s?.color }}>{asset.fearGreedScore}</p>
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: s?.bg, color: s?.textColor }}
                    >
                      {s?.label}
                    </span>
                    <p className="text-[10px] text-gray-400 mt-2">RSI {asset.rsi}</p>
                    <button
                      className="mt-2 text-[10px] text-blue-500 hover:underline"
                      onClick={() => { setSelectedAsset(asset.id); setActiveTab('overview') }}
                    >
                      Lihat histori →
                    </button>
                  </div>
                )
              })}
            </div>

            <COTPanel cotData={cotData} />

            {/* Metodologi */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-blue-800 mb-2">Metodologi Kalkulasi Fear &amp; Greed</h3>
              <div className="text-xs text-blue-700 space-y-1">
                <p><strong>RSI (40%)</strong> — Relative Strength Index 14 hari. &gt;70 = Greed, &lt;30 = Fear.</p>
                <p><strong>Volatilitas ATR (30%)</strong> — Average True Range. ATR tinggi = ketidakpastian = Fear.</p>
                <p><strong>Volume Momentum (30%)</strong> — Rasio volume hari ini vs rata-rata 20 hari. &gt;1.5x = bullish.</p>
                <p className="mt-2 text-blue-500">Rumus: (RSI × 0.4) + (100 − ATR_normalized × 100 × 0.3) + (VolumeRatio/2 × 100 × 0.3)</p>
              </div>
            </div>
          </>
        )}

        {/* ═══ WHALE ACTIVITY TAB ═══ */}
        {activeTab === 'whale' && (
          <>
            <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              On-chain Transactions — BTC &amp; ETH (threshold &gt; $1M)
            </p>
            <WhaleTable transactions={whaleActivity} />

            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Metodologi Deteksi Whale</h3>
              <div className="text-xs text-gray-500 space-y-1.5">
                <p>
                  <span className="font-medium text-green-700">Akumulasi (BUY)</span>
                  {' '}— Dana berpindah dari exchange wallet ke cold/personal wallet.
                  Sinyal bahwa holder besar menarik dana dari pasar (bullish).
                </p>
                <p>
                  <span className="font-medium text-red-700">Distribusi (SELL)</span>
                  {' '}— Dana masuk ke exchange dari cold wallet.
                  Sinyal bahwa holder besar bersiap menjual (bearish).
                </p>
                <p className="text-gray-400 pt-1">
                  Sumber: Whale Alert API · Etherscan API · BscScan API
                  · Minimum transaksi: $1,000,000 USD ekuivalen
                </p>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
