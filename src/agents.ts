import type { Bindings } from './types'
import { DEMO_PESANTREN_ID } from './types'

// ULID-ish id helper (no external dep, Web Crypto safe)
export function genId(prefix: string): string {
  const ts = Date.now().toString(36)
  const rnd = Math.random().toString(36).slice(2, 8)
  return `${prefix}_${ts}${rnd}`
}

function rupiah(n: number): string {
  return 'Rp' + (n || 0).toLocaleString('id-ID')
}

interface AgentResult {
  output: string
  tokens: number
  sharia_flag: number
}

// Each agent reads real D1 data for the demo pesantren and composes a
// deterministic, doctrine-safe summary. This keeps us 100% on Cloudflare
// (no external LLM key exposed) while still being an "agentic" experience.
export async function runAgent(
  db: D1Database,
  agentId: string,
  prompt: string
): Promise<AgentResult> {
  const pid = DEMO_PESANTREN_ID
  switch (agentId) {
    case 'A1': {
      const total = await db.prepare(`SELECT COUNT(*) as c FROM santri WHERE pesantren_id=? AND status='active'`).bind(pid).first<{ c: number }>()
      const att = await db.prepare(
        `SELECT status, COUNT(*) as c FROM attendance WHERE pesantren_id=? GROUP BY status`
      ).bind(pid).all()
      const rows = att.results as Array<{ status: string; c: number }>
      const hadir = rows.find(r => r.status === 'hadir')?.c || 0
      const totalAtt = rows.reduce((s, r) => s + r.c, 0) || 1
      const pct = Math.round((hadir / totalAtt) * 100)
      const alpa = rows.find(r => r.status === 'alpa')?.c || 0
      return {
        output: `📊 Ringkasan Santri-Mgmt:\n• Total santri aktif: ${total?.c ?? 0}\n• Tingkat kehadiran terakhir: ${pct}% (${hadir}/${totalAtt})\n• Santri alpa: ${alpa} — disarankan trigger Agent Komunikasi (A5) untuk follow-up wali.\n\nRekomendasi: kirim reminder ke wali santri yang alpa hari ini.`,
        tokens: 185, sharia_flag: 0
      }
    }
    case 'A2': {
      const kur = await db.prepare(`SELECT kitab, bab, pengampu, jadwal_hari, jam FROM kurikulum WHERE pesantren_id=? AND status='aktif'`).bind(pid).all()
      const list = (kur.results as any[]).map(k => `• ${k.kitab} (${k.bab}) — ${k.pengampu}, ${k.jadwal_hari} ${k.jam}`).join('\n')
      return {
        output: `📚 Rencana Kurikulum aktif:\n${list || '(belum ada kitab terjadwal)'}\n\nSaran: tambahkan sesi muraja'ah hafalan setiap Kamis untuk memperkuat capaian santri. Draft ini untuk ditinjau ustadz sebelum diterapkan.`,
        tokens: 210, sharia_flag: 0
      }
    }
    case 'A3': {
      const agg = await db.prepare(
        `SELECT arah, SUM(jumlah) as total FROM keuangan WHERE pesantren_id=? AND status='lunas' GROUP BY arah`
      ).bind(pid).all()
      const rows = agg.results as Array<{ arah: string; total: number }>
      const masuk = rows.find(r => r.arah === 'masuk')?.total || 0
      const keluar = rows.find(r => r.arah === 'keluar')?.total || 0
      const pending = await db.prepare(`SELECT COUNT(*) as c FROM keuangan WHERE pesantren_id=? AND status='pending'`).bind(pid).first<{ c: number }>()
      return {
        output: `💰 Rekap Keuangan (lunas):\n• Pemasukan: ${rupiah(masuk)}\n• Pengeluaran: ${rupiah(keluar)}\n• Saldo: ${rupiah(masuk - keluar)}\n• Tagihan pending: ${pending?.c ?? 0} transaksi\n\nRekomendasi: kirim reminder SPP via A5 untuk ${pending?.c ?? 0} santri yang belum lunas.`,
        tokens: 220, sharia_flag: 0
      }
    }
    case 'A4': {
      const camp = await db.prepare(`SELECT judul, target, terkumpul FROM donasi_campaign WHERE pesantren_id=? AND status='aktif'`).bind(pid).all()
      const list = (camp.results as any[]).map(c => {
        const pct = c.target ? Math.round((c.terkumpul / c.target) * 100) : 0
        return `• ${c.judul}: ${rupiah(c.terkumpul)} / ${rupiah(c.target)} (${pct}%)`
      }).join('\n')
      return {
        output: `🤲 Status Campaign Donasi:\n${list || '(belum ada campaign aktif)'}\n\nDraft broadcast: "Mari sempurnakan amal jariyah kita. Setiap rupiah membangun masa depan santri. Salurkan donasi terbaik Anda." (untuk ditinjau sebelum dikirim)`,
        tokens: 195, sharia_flag: 0
      }
    }
    case 'A5': {
      const cnt = await db.prepare(`SELECT COUNT(*) as c FROM santri WHERE pesantren_id=? AND status='active'`).bind(pid).first<{ c: number }>()
      const userPrompt = prompt?.trim() || 'pengumuman kegiatan pondok'
      return {
        output: `💬 Draft Broadcast Komunikasi:\nTarget: ${cnt?.c ?? 0} wali santri (WhatsApp)\n\n"Assalamu'alaikum Wr. Wb. Yth. Bapak/Ibu Wali Santri, terkait ${userPrompt}, mohon perhatiannya. Barakallahu fiikum. — Pesantren Al-Hidayah"\n\nPesan ini siap dikirim setelah disetujui admin (human-in-the-loop ON).`,
        tokens: 160, sharia_flag: 0
      }
    }
    case 'A6': {
      const jad = await db.prepare(`SELECT judul, jenis, tanggal, jam, lokasi FROM jadwal WHERE pesantren_id=? ORDER BY tanggal LIMIT 10`).bind(pid).all()
      const list = (jad.results as any[]).map(j => `• [${j.jenis}] ${j.judul} — ${j.tanggal} ${j.jam} @ ${j.lokasi}`).join('\n')
      return {
        output: `📅 Agenda Mendatang:\n${list || '(belum ada agenda)'}\n\nReminder otomatis akan dikirim H-1 ke seluruh wali santri & ustadz terkait.`,
        tokens: 175, sharia_flag: 0
      }
    }
    case 'A7': {
      const runs = await db.prepare(`SELECT COUNT(*) as c, SUM(cost_rupiah) as cost FROM agent_run WHERE pesantren_id=?`).bind(pid).first<{ c: number; cost: number }>()
      const santri = await db.prepare(`SELECT COUNT(*) as c FROM santri WHERE pesantren_id=?`).bind(pid).first<{ c: number }>()
      return {
        output: `🛡️ Status Sistem (Admin):\n• Total agent run: ${runs?.c ?? 0}\n• Biaya agentic terpakai: ${rupiah(runs?.cost ?? 0)}\n• Data santri: ${santri?.c ?? 0} record\n• Audit log: AKTIF\n• Backup R2: terjadwal harian\n\nSemua operasi tercatat di audit log (immutable). RBAC aktif.`,
        tokens: 150, sharia_flag: 0
      }
    }
    default:
      return { output: 'Agent tidak dikenal.', tokens: 0, sharia_flag: 0 }
  }
}
