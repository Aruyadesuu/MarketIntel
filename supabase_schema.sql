-- ============================================================
-- MarketIntel — Database Schema (Supabase / PostgreSQL)
-- ============================================================
-- Jalankan skrip ini di Supabase SQL Editor:
-- https://app.supabase.com/project/_/sql

-- ── Tabel 1: Histori Sentimen Pasar ─────────────────────────
-- Menyimpan skor Fear & Greed harian per aset (FR-01)
CREATE TABLE IF NOT EXISTS market_sentiment (
    id            BIGSERIAL PRIMARY KEY,
    asset_id      VARCHAR(10)    NOT NULL,           -- 'btc', 'eth', 'gold', 'oil', 'idr'
    asset_name    VARCHAR(50)    NOT NULL,
    price         NUMERIC(20, 8) NOT NULL,            -- Harga penutupan
    price_change  NUMERIC(8, 4),                      -- Perubahan % dari hari sebelumnya
    rsi           NUMERIC(6, 2),                      -- Relative Strength Index (0-100)
    atr_percent   NUMERIC(8, 4),                      -- ATR sebagai % harga
    volume_ratio  NUMERIC(8, 4),                      -- Volume ratio vs rata-rata 20 hari
    fg_score      SMALLINT       NOT NULL CHECK (fg_score BETWEEN 0 AND 100),
    fg_label      VARCHAR(20)    NOT NULL,             -- 'Extreme Fear', 'Fear', dll.
    recorded_at   TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
    UNIQUE (asset_id, recorded_at::date)              -- Satu record per aset per hari
);

CREATE INDEX idx_sentiment_asset_date ON market_sentiment (asset_id, recorded_at DESC);

-- ── Tabel 2: Log Aktivitas Whale ─────────────────────────────
-- Menyimpan transaksi on-chain berskala besar (FR-02)
CREATE TABLE IF NOT EXISTS whale_activities (
    id            BIGSERIAL PRIMARY KEY,
    tx_hash       VARCHAR(100)   UNIQUE,              -- Hash transaksi blockchain
    asset         VARCHAR(10)    NOT NULL,            -- 'BTC' atau 'ETH'
    amount_usd    NUMERIC(20, 2) NOT NULL,            -- Nilai dalam USD
    volume        VARCHAR(50),                         -- Volume dalam unit aset ("76.4 BTC")
    from_address  TEXT           NOT NULL,
    to_address    TEXT           NOT NULL,
    from_label    VARCHAR(100),                        -- Label jika diketahui ("Binance")
    to_label      VARCHAR(100),
    action        VARCHAR(10)    NOT NULL              -- 'buy', 'sell', 'transfer'
                  CHECK (action IN ('buy', 'sell', 'transfer')),
    detected_at   TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_whale_asset       ON whale_activities (asset, detected_at DESC);
CREATE INDEX idx_whale_detected_at ON whale_activities (detected_at DESC);
CREATE INDEX idx_whale_action      ON whale_activities (action, detected_at DESC);

-- ── Tabel 3: Data COT Institusional ─────────────────────────
-- Menyimpan data mingguan Commitment of Traders (Forex & Komoditas)
CREATE TABLE IF NOT EXISTS cot_data (
    id            BIGSERIAL PRIMARY KEY,
    asset         VARCHAR(20)    NOT NULL,
    report_date   DATE           NOT NULL,            -- Tanggal laporan COT
    long_pct      NUMERIC(5, 2)  NOT NULL,            -- % posisi long institusional
    short_pct     NUMERIC(5, 2)  NOT NULL,
    net_change    NUMERIC(6, 2),                       -- Perubahan net position dari minggu lalu
    source        VARCHAR(50)    DEFAULT 'CFTC',
    created_at    TIMESTAMPTZ    DEFAULT NOW(),
    UNIQUE (asset, report_date)
);

-- ── Row Level Security ────────────────────────────────────────
ALTER TABLE market_sentiment ENABLE ROW LEVEL SECURITY;
ALTER TABLE whale_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE cot_data         ENABLE ROW LEVEL SECURITY;

-- Read-only untuk user anonim (frontend publik)
CREATE POLICY "Public read sentiment" ON market_sentiment FOR SELECT USING (true);
CREATE POLICY "Public read whale"     ON whale_activities FOR SELECT USING (true);
CREATE POLICY "Public read cot"       ON cot_data         FOR SELECT USING (true);

-- Insert hanya dari service role (backend)
CREATE POLICY "Service insert sentiment" ON market_sentiment FOR INSERT
    WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service insert whale"     ON whale_activities FOR INSERT
    WITH CHECK (auth.role() = 'service_role');
CREATE POLICY "Service insert cot"       ON cot_data         FOR INSERT
    WITH CHECK (auth.role() = 'service_role');

-- ── Seed Data Contoh ─────────────────────────────────────────
INSERT INTO market_sentiment (asset_id, asset_name, price, price_change, rsi, atr_percent, volume_ratio, fg_score, fg_label)
VALUES
    ('btc',  'Bitcoin',    107420.00, 3.1, 72.0, 3.5, 1.65, 74, 'Greed'),
    ('eth',  'Ethereum',    2891.50,  2.4, 65.0, 2.8, 1.40, 65, 'Greed'),
    ('gold', 'Gold',        3342.10,  1.2, 61.0, 0.9, 1.30, 63, 'Greed'),
    ('oil',  'Crude Oil',     74.85, -0.4, 48.0, 2.1, 0.95, 50, 'Neutral'),
    ('idr',  'IDR/USD',   0.000063, -0.8, 42.0, 1.2, 0.85, 44, 'Neutral')
ON CONFLICT (asset_id, recorded_at::date) DO NOTHING;
