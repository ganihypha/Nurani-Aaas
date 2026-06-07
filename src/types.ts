// Cloudflare bindings for Nurani AaaS
export type Bindings = {
  DB: D1Database
}

// Demo single-tenant context (Sprint 0). Multi-tenant SSO = Sprint 1+.
export const DEMO_PESANTREN_ID = 'psn_demo01'

// 7 Agents — Preset B All-Pesantren Ops
export interface AgentDef {
  id: string
  name: string
  icon: string
  tier: 'core' | 'enabler' | 'system'
  purpose: string
  capabilities: string[]
}

export const AGENTS: AgentDef[] = [
  {
    id: 'A1', name: 'Santri-Mgmt', icon: 'fa-user-graduate', tier: 'core',
    purpose: 'Enrollment, profil, attendance, raport santri',
    capabilities: ['Ringkas absensi', 'Deteksi anomali absen', 'Draft raport', 'Cari santri (NL)']
  },
  {
    id: 'A2', name: 'Kurikulum', icon: 'fa-book-quran', tier: 'enabler',
    purpose: 'Planner kitab kuning, jadwal halaqah, materi',
    capabilities: ['Susun rencana kitab', 'Distribusi materi', 'Saran jadwal halaqah']
  },
  {
    id: 'A3', name: 'Keuangan', icon: 'fa-coins', tier: 'core',
    purpose: 'SPP, infaq, kas pondok, rekonsiliasi Duitku',
    capabilities: ['Rekap keuangan', 'Reminder SPP', 'Laporan kas bulanan']
  },
  {
    id: 'A4', name: 'Donasi', icon: 'fa-hand-holding-heart', tier: 'core',
    purpose: 'Campaign, donor CRM, kuitansi, broadcast',
    capabilities: ['Buat campaign', 'Rekap donasi', 'Draft broadcast donatur']
  },
  {
    id: 'A5', name: 'Komunikasi', icon: 'fa-comments', tier: 'enabler',
    purpose: 'Broadcast WA/Telegram, portal ortu, alert',
    capabilities: ['Draft pesan broadcast', 'Reminder otomatis', 'Notifikasi wali']
  },
  {
    id: 'A6', name: 'Jadwal', icon: 'fa-calendar-days', tier: 'enabler',
    purpose: 'Sholat, kajian, kalender hijriah, reminder',
    capabilities: ['Susun agenda', 'Reminder kajian', 'Kalender event']
  },
  {
    id: 'A7', name: 'Admin', icon: 'fa-shield-halved', tier: 'system',
    purpose: 'User roles, audit log, backup, system ops',
    capabilities: ['Audit log', 'Kelola peran', 'Status sistem']
  }
]
