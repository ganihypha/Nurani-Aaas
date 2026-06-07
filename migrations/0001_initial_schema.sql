-- ============================================================
-- NURANI AaaS — D1 Initial Schema (0001)
-- Doctrine: MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0
-- Wedge: W8 Pesantren Digital Ops (PRIMARY) + W1 Tadarus (SECONDARY)
-- 7 Agents Preset B — All-Pesantren Ops
-- Multi-tenant: every business row scoped by pesantren_id
-- ============================================================

-- ---------- Pesantren (top-level tenant) ----------
CREATE TABLE IF NOT EXISTS pesantren (
  id                   TEXT PRIMARY KEY,
  slug                 TEXT UNIQUE NOT NULL,
  name                 TEXT NOT NULL,
  region               TEXT NOT NULL DEFAULT 'banyumas',   -- banyumas|jateng|nasional
  tier                 TEXT NOT NULL DEFAULT 'starter',    -- starter|growth|sovereign|network
  alamat               TEXT,
  duitku_merchant_ref  TEXT,
  sharia_rekening_optin INTEGER NOT NULL DEFAULT 0,
  status               TEXT NOT NULL DEFAULT 'active',      -- active|paused|churned
  created_at           INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_pesantren_region ON pesantren(region);
CREATE INDEX IF NOT EXISTS idx_pesantren_status ON pesantren(status);

-- ---------- Ustadz (staff / operators) ----------
CREATE TABLE IF NOT EXISTS ustadz (
  id            TEXT PRIMARY KEY,
  pesantren_id  TEXT NOT NULL REFERENCES pesantren(id),
  name          TEXT NOT NULL,
  email         TEXT,
  role          TEXT NOT NULL DEFAULT 'ustadz',  -- pengasuh|admin|ustadz|wali_kelas
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ustadz_pesantren ON ustadz(pesantren_id);

-- ---------- Santri (students) ----------
CREATE TABLE IF NOT EXISTS santri (
  id               TEXT PRIMARY KEY,
  pesantren_id     TEXT NOT NULL REFERENCES pesantren(id),
  nama             TEXT NOT NULL,
  gender           TEXT CHECK (gender IN ('L','P')) DEFAULT 'L',
  tgl_lahir        TEXT,
  kelas            TEXT,
  wali_nama        TEXT,
  wali_hp          TEXT,
  enrolled_at      INTEGER NOT NULL,
  last_activity_at INTEGER,
  status           TEXT NOT NULL DEFAULT 'active',  -- active|alumni|inactive
  created_at       INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_santri_pesantren ON santri(pesantren_id);
CREATE INDEX IF NOT EXISTS idx_santri_active ON santri(pesantren_id, status);

-- ---------- Attendance (A1 Santri-Mgmt) ----------
CREATE TABLE IF NOT EXISTS attendance (
  id            TEXT PRIMARY KEY,
  pesantren_id  TEXT NOT NULL REFERENCES pesantren(id),
  santri_id     TEXT NOT NULL REFERENCES santri(id),
  tanggal       TEXT NOT NULL,                    -- YYYY-MM-DD
  status        TEXT NOT NULL DEFAULT 'hadir',    -- hadir|izin|sakit|alpa
  halaqah       TEXT,
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_attendance_pesantren ON attendance(pesantren_id, tanggal);
CREATE INDEX IF NOT EXISTS idx_attendance_santri ON attendance(santri_id);

-- ---------- Kurikulum / Halaqah sessions (A2 Kurikulum) ----------
CREATE TABLE IF NOT EXISTS kurikulum (
  id            TEXT PRIMARY KEY,
  pesantren_id  TEXT NOT NULL REFERENCES pesantren(id),
  kitab         TEXT NOT NULL,
  bab           TEXT,
  pengampu      TEXT,
  jadwal_hari   TEXT,                              -- senin|selasa|...
  jam           TEXT,
  status        TEXT NOT NULL DEFAULT 'aktif',
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_kurikulum_pesantren ON kurikulum(pesantren_id);

-- ---------- Keuangan / Transaksi (A3 Keuangan) ----------
CREATE TABLE IF NOT EXISTS keuangan (
  id            TEXT PRIMARY KEY,
  pesantren_id  TEXT NOT NULL REFERENCES pesantren(id),
  jenis         TEXT NOT NULL,                     -- spp|infaq|kas|pengeluaran
  arah          TEXT NOT NULL DEFAULT 'masuk',     -- masuk|keluar
  santri_id     TEXT,
  keterangan    TEXT,
  jumlah        INTEGER NOT NULL,                  -- rupiah
  tanggal       TEXT NOT NULL,                     -- YYYY-MM-DD
  status        TEXT NOT NULL DEFAULT 'lunas',     -- lunas|pending
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_keuangan_pesantren ON keuangan(pesantren_id, tanggal);

-- ---------- Donasi (A4 Donasi) ----------
CREATE TABLE IF NOT EXISTS donasi_campaign (
  id            TEXT PRIMARY KEY,
  pesantren_id  TEXT NOT NULL REFERENCES pesantren(id),
  judul         TEXT NOT NULL,
  deskripsi     TEXT,
  target        INTEGER NOT NULL DEFAULT 0,
  terkumpul     INTEGER NOT NULL DEFAULT 0,
  status        TEXT NOT NULL DEFAULT 'aktif',     -- aktif|selesai|ditutup
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_donasi_pesantren ON donasi_campaign(pesantren_id);

CREATE TABLE IF NOT EXISTS donasi_transaksi (
  id            TEXT PRIMARY KEY,
  pesantren_id  TEXT NOT NULL REFERENCES pesantren(id),
  campaign_id   TEXT NOT NULL REFERENCES donasi_campaign(id),
  donatur       TEXT NOT NULL DEFAULT 'Hamba Allah',
  jumlah        INTEGER NOT NULL,
  metode        TEXT DEFAULT 'duitku',
  tanggal       TEXT NOT NULL,
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_donasi_tx_campaign ON donasi_transaksi(campaign_id);

-- ---------- Jadwal (A6 Jadwal) ----------
CREATE TABLE IF NOT EXISTS jadwal (
  id            TEXT PRIMARY KEY,
  pesantren_id  TEXT NOT NULL REFERENCES pesantren(id),
  judul         TEXT NOT NULL,
  jenis         TEXT NOT NULL DEFAULT 'kajian',    -- sholat|kajian|event|tadarus
  tanggal       TEXT,
  jam           TEXT,
  lokasi        TEXT,
  catatan       TEXT,
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_jadwal_pesantren ON jadwal(pesantren_id);

-- ---------- Komunikasi broadcast log (A5 Komunikasi) ----------
CREATE TABLE IF NOT EXISTS komunikasi (
  id            TEXT PRIMARY KEY,
  pesantren_id  TEXT NOT NULL REFERENCES pesantren(id),
  channel       TEXT NOT NULL DEFAULT 'whatsapp',  -- whatsapp|telegram|portal
  judul         TEXT NOT NULL,
  pesan         TEXT NOT NULL,
  penerima      TEXT,                              -- 'semua_wali' | kelas | etc
  jumlah_target INTEGER NOT NULL DEFAULT 0,
  status        TEXT NOT NULL DEFAULT 'terkirim',
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_komunikasi_pesantren ON komunikasi(pesantren_id);

-- ---------- Agent runs (billing + audit source) ----------
CREATE TABLE IF NOT EXISTS agent_run (
  id            TEXT PRIMARY KEY,
  pesantren_id  TEXT NOT NULL REFERENCES pesantren(id),
  agent_id      TEXT NOT NULL,                     -- A1..A7
  prompt        TEXT,
  output        TEXT,
  tokens_used   INTEGER NOT NULL DEFAULT 0,
  cost_rupiah   INTEGER NOT NULL DEFAULT 50,
  status        TEXT NOT NULL DEFAULT 'ok',        -- ok|error|filtered
  sharia_flag   INTEGER NOT NULL DEFAULT 0,
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_agentrun_billing ON agent_run(pesantren_id, created_at);

-- ---------- Payment (Duitku MoR) ----------
CREATE TABLE IF NOT EXISTS payment (
  id            TEXT PRIMARY KEY,
  pesantren_id  TEXT NOT NULL REFERENCES pesantren(id),
  duitku_ref    TEXT UNIQUE,
  amount_rupiah INTEGER NOT NULL,
  type          TEXT NOT NULL DEFAULT 'subscription', -- subscription|metered|addon
  status        TEXT NOT NULL DEFAULT 'pending',   -- pending|paid|failed|refunded
  paid_at       INTEGER,
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_payment_pesantren ON payment(pesantren_id);
