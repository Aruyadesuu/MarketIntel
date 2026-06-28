# 📈 MarketIntel — Market & Whale Analytics Platform

Platform analisis pasar finansial untuk IDR/USD, Gold, Oil, BTC, dan ETH dengan fitur Fear & Greed Sentiment dan Whale/Institutional Activity Tracker.

---

## 🚀 Cara Menjalankan (Quick Start)

### Prasyarat
- **Node.js** versi 18 atau lebih baru ([download](https://nodejs.org))
- **npm** atau **yarn**

### Langkah 1 — Install dependensi
```bash
npm install
```

### Langkah 2 — Setup environment (opsional untuk dev)
```bash
cp .env.example .env.local
# Edit .env.local dan isi API key jika ada
```

### Langkah 3 — Jalankan development server
```bash
npm run dev
```

Buka browser di **http://localhost:5173** — aplikasi langsung berjalan dengan data mock.

### Langkah 4 — Build untuk production
```bash
npm run build
npm run preview   # preview build hasil produksi
```

---

## 🗂 Struktur Proyek

```
marketintel/
├── src/
│   ├── components/
│   │   ├── AssetCard.jsx         # Kartu instrumen (harga + sentimen)
│   │   ├── FearGreedGauge.jsx    # Gauge Fear & Greed komposit
│   │   ├── WhaleActivity.jsx     # List, Table, dan COT Panel
│   │   └── SentimentChart.jsx    # Chart histori 30 hari (Recharts)
│   ├── hooks/
│   │   └── useMarketData.js      # Custom hook + auto-refresh
│   ├── lib/
│   │   ├── fearGreed.js          # Algoritma Fear & Greed (FR-01)
│   │   └── whaleDetection.js     # Logika deteksi whale (FR-02)
│   ├── pages/
│   │   └── Dashboard.jsx         # Halaman utama (3 tab)
│   ├── services/
│   │   └── marketService.js      # Lapisan API (mock → real)
│   └── main.jsx
├── supabase_schema.sql           # Schema database Supabase
├── .env.example                  # Template environment variables
└── package.json
```

---

## 🔌 Integrasi API (Production)

Untuk mengganti mock data dengan data real, edit `src/services/marketService.js`:

### Harga Crypto (Gratis)
```js
// CoinGecko — tidak perlu API key
const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true')
```

### Whale Tracking
```js
// Whale Alert API — https://whale-alert.io/
const res = await fetch(`https://api.whale-alert.io/v1/transactions?api_key=${KEY}&min_value=1000000`)
```

### Harga Forex & Komoditas
```js
// Alpha Vantage — https://www.alphavantage.co
const res = await fetch(`https://www.alphavantage.co/query?function=FX_DAILY&from_symbol=USD&to_symbol=IDR&apikey=${KEY}`)
```

### Database Supabase
```bash
# 1. Buat project di https://app.supabase.com
# 2. Jalankan supabase_schema.sql di SQL Editor
# 3. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di .env.local
npm install @supabase/supabase-js
```

---

## 📊 Fitur

| Fitur | Status | Catatan |
|---|---|---|
| Asset grid (5 instrumen) | ✅ | IDR/USD, Gold, Oil, BTC, ETH |
| Fear & Greed Score | ✅ | Berbasis RSI + ATR + Volume |
| Gauge komposit | ✅ | Visual needle + color coding |
| Whale Activity list | ✅ | Klasifikasi Buy/Sell |
| Whale Table detail | ✅ | Dengan Tx hash |
| COT Institutional Proxy | ✅ | Untuk Forex & Komoditas |
| Histori chart 30 hari | ✅ | Recharts area chart |
| Auto-refresh | ✅ | 5 detik (demo) / 1 jam (prod) |
| Data real-time | 🔧 | Ganti mock di marketService.js |
| Backend Node.js | 🔧 | Opsional untuk production |

---

## 🛠 Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS v3
- **Charts**: Recharts
- **Icons**: Lucide React
- **Database**: Supabase (PostgreSQL)
- **Data Sources**: CoinGecko, Whale Alert, Alpha Vantage, CFTC (COT)
