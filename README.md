# 🕌 Nurani AaaS — Asisten Digital Berdaulat untuk Pesantren Indonesia

> **Religious Agentic-as-a-Service** untuk pesantren, majelis, dan komunitas Indonesia.
> Cloudflare-native · Edge-first · D-1 Truth-Lock · Sharia-respectful

**Owner**: Reza Estes / Haidar Faras — *Sovereign AI Dev* (Capster + Full-Stack Dev, Purwokerto)
**Co-Founder**: Gyss — *spousal 50/50 full equal partnership*
**Doctrine**: MASTER-ARCHITECT-PROMPT v5.0 + v7.0 + v8.0 OVERRIDE-LOCK
**Wedge Lock**: W8 Pesantren Digital Ops (PRIMARY) + W1 Tadarus Platform (SECONDARY)
**Agent Composition**: Preset B — All-Pesantren Ops (7 agents)

---

## 🎯 Project Overview
- **Nama**: Nurani AaaS
- **Tujuan**: Digitalisasi penuh operasional harian pesantren — manajemen santri, keuangan/SPP, donasi, kurikulum kitab kuning, jadwal kajian, dan komunikasi wali santri — dibantu 7 agen AI dengan mode *human-in-the-loop*.
- **Fitur Utama**:
  - Landing page Sovereign Green + Gold (visi, wedge, 7 agen)
  - Dashboard SPA: Beranda (stats), Agen AI, Santri, Keuangan, Donasi, Jadwal, Kurikulum, Komunikasi
  - 7 Agen AI (Preset B) — membaca data D1 nyata & menyusun ringkasan/draft doctrine-safe (tanpa LLM key tereskpos)
  - Billing meter agentic + audit (agent_run)
  - Multi-tenant ready (scoped by `pesantren_id`)

## 🌐 URLs
- **Production**: https://nurani-aaas.pages.dev
- **Custom domain**: https://nurani.sparkmind.web.id
- **Latest deploy**: https://07c257bf.nurani-aaas.pages.dev
- **GitHub**: https://github.com/ganihypha/Nurani-Aaas
- **Sandbox dev**: lihat output `GetServiceUrl` (port 3000)

## 🧩 Functional Entry URIs

### Halaman
| Path | Deskripsi |
|---|---|
| `GET /` | Landing page |
| `GET /app` | Dashboard SPA |

### API
| Method | Path | Deskripsi |
|---|---|---|
| `GET` | `/api/stats` | Ringkasan operasional (santri, saldo, donasi, agent runs) |
| `GET` | `/api/agents` | Daftar 7 agen |
| `POST` | `/api/agents/:id/run` | Jalankan agen `A1..A7`. Body: `{ "prompt": "..." }` |
| `GET` | `/api/agents/runs` | 15 run agen terbaru |
| `GET` / `POST` / `DELETE` | `/api/santri` `/api/santri/:id` | CRUD santri |
| `GET` / `POST` | `/api/keuangan` | Transaksi keuangan (SPP/infaq/kas) |
| `GET` / `POST` | `/api/donasi` | Campaign donasi |
| `GET` / `POST` | `/api/jadwal` | Jadwal & agenda |
| `GET` | `/api/kurikulum` | Kurikulum kitab/halaqah |
| `GET` / `POST` | `/api/komunikasi` | Broadcast wali santri |
| `GET` | `/api/attendance` | Rekap absensi |

## 🗄️ Data Architecture
- **Storage**: Cloudflare D1 (SQLite, binding `DB`, database `nurani-production`)
- **Tabel utama**: `pesantren`, `ustadz`, `santri`, `attendance`, `kurikulum`, `keuangan`, `donasi_campaign`, `donasi_transaksi`, `jadwal`, `komunikasi`, `agent_run`, `payment`
- **Multi-tenant**: setiap baris bisnis di-scope dengan `pesantren_id` (demo: `psn_demo01` = Pesantren Al-Hidayah)
- **Pembayaran**: skema `payment` siap untuk MoR Duitku (subscription/metered/addon)

## 👤 User Guide
1. Buka `/` untuk melihat landing & 7 agen.
2. Klik **Buka Dashboard** → `/app`.
3. Di sidebar pilih modul (Santri, Keuangan, Donasi, dll).
4. Buka tab **Agen AI** → pilih agen → masukkan prompt → **Jalankan**. Output ditampilkan & tercatat di `agent_run`.
5. Tambah data via form pada masing-masing modul (tersimpan ke D1).

## 🚀 Deployment
- **Platform**: Cloudflare Pages + Workers (Hono)
- **Tech Stack**: Hono 4 + Vite 6 + TypeScript + Cloudflare D1 + TailwindCSS (CDN) + FontAwesome
- **Status**: ✅ Active (lokal sandbox) · Cloudflare deploy via BYOK
- **Build**: `npm run build` → `dist/_worker.js`

### Perintah penting
```bash
npm install
npm run build
npm run db:migrate:local   # apply migration ke D1 lokal
npm run db:seed            # seed data demo
pm2 start ecosystem.config.cjs   # jalankan dev server (port 3000)
```

### Deploy produksi (BYOK Cloudflare)
```bash
npx wrangler d1 create nurani-production      # buat DB, salin database_id ke wrangler.jsonc
npx wrangler d1 migrations apply nurani-production   # migrasi remote
npx wrangler pages project create nurani-aaas --production-branch main
npm run deploy
```

## 🔜 Belum Diimplementasikan / Next Steps
- Integrasi pembayaran Duitku (MoR) live + webhook
- Multi-tenant SSO & RBAC penuh (Sprint 1+)
- Integrasi LLM eksternal (via Cloudflare AI Gateway) untuk agen — saat ini deterministic/doctrine-safe
- Broadcast WhatsApp/Telegram live (saat ini draft + log)
- Portal wali santri & tracking hafalan (W1 Tadarus)

---
**Last Updated**: 2026-06-07
