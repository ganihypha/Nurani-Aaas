import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { renderer } from './renderer'
import type { Bindings } from './types'
import { AGENTS, DEMO_PESANTREN_ID } from './types'
import { runAgent, genId } from './agents'
import { LandingPage } from './pages/landing'
import { DashboardPage } from './pages/dashboard'

const app = new Hono<{ Bindings: Bindings }>()

app.use('/api/*', cors())
app.use(renderer)

const today = () => new Date().toISOString().slice(0, 10)
const now = () => Date.now()

// ============================ API ============================

// Dashboard stats overview
app.get('/api/stats', async (c) => {
  const db = c.env.DB
  const pid = DEMO_PESANTREN_ID
  try {
    const santri = await db.prepare(`SELECT COUNT(*) as c FROM santri WHERE pesantren_id=? AND status='active'`).bind(pid).first<{ c: number }>()
    const keu = await db.prepare(`SELECT arah, SUM(jumlah) as t FROM keuangan WHERE pesantren_id=? AND status='lunas' GROUP BY arah`).bind(pid).all()
    const krows = keu.results as Array<{ arah: string; t: number }>
    const masuk = krows.find(r => r.arah === 'masuk')?.t || 0
    const keluar = krows.find(r => r.arah === 'keluar')?.t || 0
    const donasi = await db.prepare(`SELECT SUM(terkumpul) as t FROM donasi_campaign WHERE pesantren_id=?`).bind(pid).first<{ t: number }>()
    const runs = await db.prepare(`SELECT COUNT(*) as c, SUM(cost_rupiah) as cost FROM agent_run WHERE pesantren_id=?`).bind(pid).first<{ c: number; cost: number }>()
    const pesantren = await db.prepare(`SELECT name, tier, region FROM pesantren WHERE id=?`).bind(pid).first()
    return c.json({
      pesantren,
      santri_aktif: santri?.c ?? 0,
      saldo: masuk - keluar,
      pemasukan: masuk,
      pengeluaran: keluar,
      donasi_terkumpul: donasi?.t ?? 0,
      agent_runs: runs?.c ?? 0,
      agent_cost: runs?.cost ?? 0
    })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Agents list
app.get('/api/agents', (c) => c.json({ agents: AGENTS }))

// Run an agent
app.post('/api/agents/:id/run', async (c) => {
  const db = c.env.DB
  const id = c.req.param('id').toUpperCase()
  const agent = AGENTS.find(a => a.id === id)
  if (!agent) return c.json({ error: 'Agent tidak ditemukan' }, 404)
  const body = await c.req.json().catch(() => ({}))
  const prompt = (body.prompt as string) || ''
  try {
    const result = await runAgent(db, id, prompt)
    const runId = genId('agr')
    await db.prepare(
      `INSERT INTO agent_run (id, pesantren_id, agent_id, prompt, output, tokens_used, cost_rupiah, status, sharia_flag, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?)`
    ).bind(runId, DEMO_PESANTREN_ID, id, prompt, result.output, result.tokens, 50, 'ok', result.sharia_flag, now()).run()
    return c.json({ id: runId, agent: agent.name, output: result.output, tokens: result.tokens, cost: 50 })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Recent agent runs
app.get('/api/agents/runs', async (c) => {
  const db = c.env.DB
  const r = await db.prepare(
    `SELECT id, agent_id, prompt, output, cost_rupiah, created_at FROM agent_run WHERE pesantren_id=? ORDER BY created_at DESC LIMIT 15`
  ).bind(DEMO_PESANTREN_ID).all()
  return c.json({ runs: r.results })
})

// ---- Santri CRUD ----
app.get('/api/santri', async (c) => {
  const db = c.env.DB
  const r = await db.prepare(`SELECT * FROM santri WHERE pesantren_id=? ORDER BY nama`).bind(DEMO_PESANTREN_ID).all()
  return c.json({ santri: r.results })
})

app.post('/api/santri', async (c) => {
  const db = c.env.DB
  const b = await c.req.json()
  if (!b.nama) return c.json({ error: 'Nama wajib diisi' }, 400)
  const id = genId('snt')
  await db.prepare(
    `INSERT INTO santri (id, pesantren_id, nama, gender, kelas, wali_nama, wali_hp, enrolled_at, last_activity_at, status, created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(id, DEMO_PESANTREN_ID, b.nama, b.gender || 'L', b.kelas || '', b.wali_nama || '', b.wali_hp || '', now(), now(), 'active', now()).run()
  return c.json({ id, ok: true })
})

app.delete('/api/santri/:id', async (c) => {
  const db = c.env.DB
  await db.prepare(`DELETE FROM santri WHERE id=? AND pesantren_id=?`).bind(c.req.param('id'), DEMO_PESANTREN_ID).run()
  return c.json({ ok: true })
})

// ---- Keuangan ----
app.get('/api/keuangan', async (c) => {
  const db = c.env.DB
  const r = await db.prepare(`SELECT * FROM keuangan WHERE pesantren_id=? ORDER BY tanggal DESC LIMIT 50`).bind(DEMO_PESANTREN_ID).all()
  return c.json({ keuangan: r.results })
})

app.post('/api/keuangan', async (c) => {
  const db = c.env.DB
  const b = await c.req.json()
  if (!b.jumlah || !b.jenis) return c.json({ error: 'Jenis & jumlah wajib' }, 400)
  const id = genId('keu')
  await db.prepare(
    `INSERT INTO keuangan (id, pesantren_id, jenis, arah, santri_id, keterangan, jumlah, tanggal, status, created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?)`
  ).bind(id, DEMO_PESANTREN_ID, b.jenis, b.arah || 'masuk', b.santri_id || null, b.keterangan || '', Number(b.jumlah), b.tanggal || today(), b.status || 'lunas', now()).run()
  return c.json({ id, ok: true })
})

// ---- Donasi ----
app.get('/api/donasi', async (c) => {
  const db = c.env.DB
  const r = await db.prepare(`SELECT * FROM donasi_campaign WHERE pesantren_id=? ORDER BY created_at DESC`).bind(DEMO_PESANTREN_ID).all()
  return c.json({ campaigns: r.results })
})

app.post('/api/donasi', async (c) => {
  const db = c.env.DB
  const b = await c.req.json()
  if (!b.judul) return c.json({ error: 'Judul wajib' }, 400)
  const id = genId('dnc')
  await db.prepare(
    `INSERT INTO donasi_campaign (id, pesantren_id, judul, deskripsi, target, terkumpul, status, created_at)
     VALUES (?,?,?,?,?,?,?,?)`
  ).bind(id, DEMO_PESANTREN_ID, b.judul, b.deskripsi || '', Number(b.target) || 0, 0, 'aktif', now()).run()
  return c.json({ id, ok: true })
})

// ---- Jadwal ----
app.get('/api/jadwal', async (c) => {
  const db = c.env.DB
  const r = await db.prepare(`SELECT * FROM jadwal WHERE pesantren_id=? ORDER BY tanggal`).bind(DEMO_PESANTREN_ID).all()
  return c.json({ jadwal: r.results })
})

app.post('/api/jadwal', async (c) => {
  const db = c.env.DB
  const b = await c.req.json()
  if (!b.judul) return c.json({ error: 'Judul wajib' }, 400)
  const id = genId('jdw')
  await db.prepare(
    `INSERT INTO jadwal (id, pesantren_id, judul, jenis, tanggal, jam, lokasi, catatan, created_at)
     VALUES (?,?,?,?,?,?,?,?,?)`
  ).bind(id, DEMO_PESANTREN_ID, b.judul, b.jenis || 'kajian', b.tanggal || today(), b.jam || '', b.lokasi || '', b.catatan || '', now()).run()
  return c.json({ id, ok: true })
})

// ---- Kurikulum ----
app.get('/api/kurikulum', async (c) => {
  const db = c.env.DB
  const r = await db.prepare(`SELECT * FROM kurikulum WHERE pesantren_id=? ORDER BY created_at`).bind(DEMO_PESANTREN_ID).all()
  return c.json({ kurikulum: r.results })
})

// ---- Komunikasi ----
app.get('/api/komunikasi', async (c) => {
  const db = c.env.DB
  const r = await db.prepare(`SELECT * FROM komunikasi WHERE pesantren_id=? ORDER BY created_at DESC LIMIT 20`).bind(DEMO_PESANTREN_ID).all()
  return c.json({ komunikasi: r.results })
})

app.post('/api/komunikasi', async (c) => {
  const db = c.env.DB
  const b = await c.req.json()
  if (!b.pesan) return c.json({ error: 'Pesan wajib' }, 400)
  const id = genId('kom')
  const cnt = await db.prepare(`SELECT COUNT(*) as c FROM santri WHERE pesantren_id=? AND status='active'`).bind(DEMO_PESANTREN_ID).first<{ c: number }>()
  await db.prepare(
    `INSERT INTO komunikasi (id, pesantren_id, channel, judul, pesan, penerima, jumlah_target, status, created_at)
     VALUES (?,?,?,?,?,?,?,?,?)`
  ).bind(id, DEMO_PESANTREN_ID, b.channel || 'whatsapp', b.judul || 'Pengumuman', b.pesan, b.penerima || 'semua_wali', cnt?.c ?? 0, 'terkirim', now()).run()
  return c.json({ id, ok: true, target: cnt?.c ?? 0 })
})

// ---- Attendance ----
app.get('/api/attendance', async (c) => {
  const db = c.env.DB
  const r = await db.prepare(
    `SELECT a.*, s.nama as santri_nama FROM attendance a JOIN santri s ON a.santri_id=s.id WHERE a.pesantren_id=? ORDER BY a.tanggal DESC LIMIT 50`
  ).bind(DEMO_PESANTREN_ID).all()
  return c.json({ attendance: r.results })
})

// ============================ PAGES ============================
app.get('/', (c) => c.render(<LandingPage />, { title: 'Nurani AaaS — Asisten Digital Pesantren' }))
app.get('/app', (c) => c.render(<DashboardPage />, { title: 'Dashboard — Nurani AaaS' }))

export default app
