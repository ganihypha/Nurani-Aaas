// ============================================================
// Nurani AaaS — Dashboard SPA (vanilla JS + axios)
// ============================================================
const rupiah = (n) => 'Rp' + (Number(n) || 0).toLocaleString('id-ID');
const el = (id) => document.getElementById(id);

const NAV = [
  { id: 'home', label: 'Beranda', icon: 'fa-gauge-high', title: 'Beranda', sub: 'Ringkasan operasional pesantren' },
  { id: 'agents', label: 'Agen AI (7)', icon: 'fa-robot', title: 'Agen AI', sub: 'Jalankan 7 agen Preset B' },
  { id: 'santri', label: 'Santri', icon: 'fa-user-graduate', title: 'Manajemen Santri', sub: 'Data & enrollment santri (A1)' },
  { id: 'keuangan', label: 'Keuangan', icon: 'fa-coins', title: 'Keuangan', sub: 'SPP, infaq, kas pondok (A3)' },
  { id: 'donasi', label: 'Donasi', icon: 'fa-hand-holding-heart', title: 'Donasi', sub: 'Campaign & donatur (A4)' },
  { id: 'jadwal', label: 'Jadwal', icon: 'fa-calendar-days', title: 'Jadwal & Agenda', sub: 'Kajian, tadarus, event (A6)' },
  { id: 'kurikulum', label: 'Kurikulum', icon: 'fa-book-quran', title: 'Kurikulum', sub: 'Kitab kuning & halaqah (A2)' },
  { id: 'komunikasi', label: 'Komunikasi', icon: 'fa-comments', title: 'Komunikasi', sub: 'Broadcast wali santri (A5)' },
];

let current = 'home';

function renderNav() {
  el('sidebar-nav').innerHTML = NAV.map(n =>
    `<a class="nav-item flex items-center gap-3 px-3 py-2.5 ${n.id === current ? 'active' : 'text-emerald-100'}" onclick="go('${n.id}')">
      <i class="fa-solid ${n.icon} w-5 text-center"></i><span>${n.label}</span></a>`).join('');
  const mob = el('mobile-nav');
  if (mob) {
    mob.innerHTML = NAV.map(n => `<option value="${n.id}" ${n.id === current ? 'selected' : ''}>${n.label}</option>`).join('');
    mob.onchange = (e) => go(e.target.value);
  }
}

function go(id) {
  current = id;
  const n = NAV.find(x => x.id === id);
  el('page-title').textContent = n.title;
  el('page-sub').textContent = n.sub;
  renderNav();
  el('view').innerHTML = '<div class="text-center text-secondary py-20"><i class="fa-solid fa-spinner fa-spin text-2xl"></i></div>';
  views[id]();
}
window.go = go;

function card(content, cls = '') { return `<div class="card p-5 fade-in ${cls}">${content}</div>`; }
function stat(label, value, icon, color = 'emerald') {
  return card(`<div class="flex items-center justify-between">
    <div><div class="text-xs text-secondary uppercase tracking-wide">${label}</div>
    <div class="text-2xl font-bold text-brand mt-1">${value}</div></div>
    <div class="w-12 h-12 rounded-xl emerald-bg text-white flex items-center justify-center text-xl"><i class="fa-solid ${icon}"></i></div>
  </div>`);
}

const views = {};

// ---------- HOME ----------
views.home = async () => {
  const { data } = await axios.get('/api/stats');
  el('pesantren-name').textContent = data.pesantren?.name || 'Pesantren';
  el('pesantren-meta').textContent = `${(data.pesantren?.tier || '').toUpperCase()} · ${data.pesantren?.region || ''}`;
  el('view').innerHTML = `
    <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      ${stat('Santri Aktif', data.santri_aktif, 'fa-user-graduate')}
      ${stat('Saldo Kas', rupiah(data.saldo), 'fa-coins')}
      ${stat('Donasi Terkumpul', rupiah(data.donasi_terkumpul), 'fa-hand-holding-heart')}
      ${stat('Agent Runs', data.agent_runs + ' · ' + rupiah(data.agent_cost), 'fa-robot')}
    </div>
    <div class="grid lg:grid-cols-2 gap-5">
      ${card(`<h3 class="font-bold text-brand mb-3"><i class="fa-solid fa-chart-line gold-text mr-2"></i>Arus Kas (lunas)</h3>
        <div class="space-y-3">
          <div><div class="flex justify-between text-sm mb-1"><span>Pemasukan</span><span class="font-semibold">${rupiah(data.pemasukan)}</span></div><div class="progress-bar"><div class="progress-fill" style="width:100%"></div></div></div>
          <div><div class="flex justify-between text-sm mb-1"><span>Pengeluaran</span><span class="font-semibold">${rupiah(data.pengeluaran)}</span></div><div class="progress-bar"><div class="progress-fill" style="width:${data.pemasukan ? Math.min(100, data.pengeluaran / data.pemasukan * 100) : 0}%"></div></div></div>
        </div>`)}
      ${card(`<h3 class="font-bold text-brand mb-3"><i class="fa-solid fa-bolt gold-text mr-2"></i>Aksi Cepat</h3>
        <div class="grid grid-cols-2 gap-3 text-sm">
          <button onclick="go('agents')" class="btn-primary py-3"><i class="fa-solid fa-robot mr-1"></i> Jalankan Agen</button>
          <button onclick="go('santri')" class="btn-gold py-3"><i class="fa-solid fa-user-plus mr-1"></i> Tambah Santri</button>
          <button onclick="go('keuangan')" class="border rounded-xl py-3 hover:bg-gray-50"><i class="fa-solid fa-coins mr-1"></i> Catat Keuangan</button>
          <button onclick="go('komunikasi')" class="border rounded-xl py-3 hover:bg-gray-50"><i class="fa-solid fa-paper-plane mr-1"></i> Broadcast WA</button>
        </div>`)}
    </div>`;
};

// ---------- AGENTS ----------
views.agents = async () => {
  const [{ data: a }, { data: r }] = await Promise.all([axios.get('/api/agents'), axios.get('/api/agents/runs')]);
  const cards = a.agents.map(ag => `
    <article class="card p-5 card-hover">
      <div class="flex items-start justify-between mb-2">
        <div class="w-11 h-11 rounded-xl emerald-bg text-white flex items-center justify-center text-lg"><i class="fa-solid ${ag.icon}"></i></div>
        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${ag.tier === 'core' ? 'badge-core' : ag.tier === 'enabler' ? 'badge-enabler' : 'badge-system'}">${ag.tier}</span>
      </div>
      <h3 class="font-bold text-brand">${ag.id} · ${ag.name}</h3>
      <p class="text-xs text-secondary mb-3">${ag.purpose}</p>
      <input id="prompt-${ag.id}" placeholder="Instruksi opsional…" class="w-full text-sm border rounded-lg px-3 py-2 mb-2"/>
      <button onclick="runAgent('${ag.id}')" class="btn-primary w-full py-2 text-sm"><i class="fa-solid fa-play mr-1"></i> Jalankan</button>
      <div id="out-${ag.id}" class="mt-3"></div>
    </article>`).join('');
  const runs = (r.runs || []).map(x =>
    `<div class="text-xs border-b py-2"><span class="font-semibold text-brand">${x.agent_id}</span> · ${new Date(x.created_at).toLocaleString('id-ID')} · ${rupiah(x.cost_rupiah)}</div>`).join('') || '<p class="text-xs text-secondary">Belum ada riwayat.</p>';
  el('view').innerHTML = `
    <div class="mb-4 card p-4 bg-amber-50 border-amber-200 text-sm text-amber-800"><i class="fa-solid fa-circle-info mr-2"></i>Mode <b>human-in-the-loop</b> aktif. Output agen adalah draft untuk ditinjau ustadz/admin sebelum dieksekusi.</div>
    <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">${cards}</div>
    ${card(`<h3 class="font-bold text-brand mb-2"><i class="fa-solid fa-clock-rotate-left gold-text mr-2"></i>Riwayat Agent Run</h3>${runs}`)}`;
};

window.runAgent = async (id) => {
  const out = el('out-' + id);
  out.innerHTML = '<div class="text-center py-3"><i class="fa-solid fa-spinner fa-spin"></i></div>';
  const prompt = el('prompt-' + id)?.value || '';
  try {
    const { data } = await axios.post(`/api/agents/${id}/run`, { prompt });
    out.innerHTML = `<div class="agent-output fade-in">${data.output}</div><div class="text-[10px] text-secondary mt-1">${data.tokens} token · ${rupiah(data.cost)}</div>`;
  } catch (e) {
    out.innerHTML = `<div class="text-red-600 text-xs">Gagal: ${e.response?.data?.error || e.message}</div>`;
  }
};

// ---------- SANTRI ----------
views.santri = async () => {
  const { data } = await axios.get('/api/santri');
  const rows = data.santri.map(s => `<tr class="border-b hover:bg-gray-50">
    <td class="py-2.5 px-3 font-medium">${s.nama}</td>
    <td class="px-3">${s.gender === 'L' ? 'Putra' : 'Putri'}</td>
    <td class="px-3">${s.kelas || '-'}</td>
    <td class="px-3 text-xs">${s.wali_nama || '-'}<br><span class="text-secondary">${s.wali_hp || ''}</span></td>
    <td class="px-3"><button onclick="delSantri('${s.id}')" class="text-red-500 hover:text-red-700"><i class="fa-solid fa-trash"></i></button></td>
  </tr>`).join('');
  el('view').innerHTML = `
    <div class="grid lg:grid-cols-3 gap-5">
      <div class="lg:col-span-2">${card(`<table class="w-full text-sm"><thead><tr class="text-left text-xs text-secondary uppercase border-b"><th class="py-2 px-3">Nama</th><th class="px-3">L/P</th><th class="px-3">Kelas</th><th class="px-3">Wali</th><th class="px-3"></th></tr></thead><tbody>${rows}</tbody></table>`)}</div>
      <div>${card(`<h3 class="font-bold text-brand mb-3"><i class="fa-solid fa-user-plus gold-text mr-2"></i>Tambah Santri</h3>
        <div class="space-y-2 text-sm">
          <input id="s-nama" placeholder="Nama santri" class="w-full border rounded-lg px-3 py-2"/>
          <select id="s-gender" class="w-full border rounded-lg px-3 py-2"><option value="L">Putra</option><option value="P">Putri</option></select>
          <input id="s-kelas" placeholder="Kelas (cth: Wustha 1)" class="w-full border rounded-lg px-3 py-2"/>
          <input id="s-wali" placeholder="Nama wali" class="w-full border rounded-lg px-3 py-2"/>
          <input id="s-hp" placeholder="No. HP wali (628…)" class="w-full border rounded-lg px-3 py-2"/>
          <button onclick="addSantri()" class="btn-primary w-full py-2.5">Simpan</button>
        </div>`)}</div>
    </div>`;
};
window.addSantri = async () => {
  const b = { nama: el('s-nama').value, gender: el('s-gender').value, kelas: el('s-kelas').value, wali_nama: el('s-wali').value, wali_hp: el('s-hp').value };
  if (!b.nama) return alert('Nama wajib diisi');
  await axios.post('/api/santri', b); go('santri');
};
window.delSantri = async (id) => { if (confirm('Hapus santri ini?')) { await axios.delete('/api/santri/' + id); go('santri'); } };

// ---------- KEUANGAN ----------
views.keuangan = async () => {
  const { data } = await axios.get('/api/keuangan');
  const rows = data.keuangan.map(k => `<tr class="border-b hover:bg-gray-50">
    <td class="py-2.5 px-3">${k.tanggal}</td>
    <td class="px-3"><span class="text-xs px-2 py-0.5 rounded-full ${k.arah === 'masuk' ? 'badge-core' : 'badge-system'}">${k.jenis}</span></td>
    <td class="px-3 text-xs">${k.keterangan || '-'}</td>
    <td class="px-3 text-right font-semibold ${k.arah === 'masuk' ? 'text-emerald-700' : 'text-red-600'}">${k.arah === 'masuk' ? '+' : '-'}${rupiah(k.jumlah)}</td>
  </tr>`).join('');
  el('view').innerHTML = `
    <div class="grid lg:grid-cols-3 gap-5">
      <div class="lg:col-span-2">${card(`<table class="w-full text-sm"><thead><tr class="text-left text-xs text-secondary uppercase border-b"><th class="py-2 px-3">Tanggal</th><th class="px-3">Jenis</th><th class="px-3">Keterangan</th><th class="px-3 text-right">Jumlah</th></tr></thead><tbody>${rows}</tbody></table>`)}</div>
      <div>${card(`<h3 class="font-bold text-brand mb-3"><i class="fa-solid fa-plus gold-text mr-2"></i>Catat Transaksi</h3>
        <div class="space-y-2 text-sm">
          <select id="k-jenis" class="w-full border rounded-lg px-3 py-2"><option value="spp">SPP</option><option value="infaq">Infaq</option><option value="kas">Kas</option><option value="pengeluaran">Pengeluaran</option></select>
          <select id="k-arah" class="w-full border rounded-lg px-3 py-2"><option value="masuk">Masuk</option><option value="keluar">Keluar</option></select>
          <input id="k-ket" placeholder="Keterangan" class="w-full border rounded-lg px-3 py-2"/>
          <input id="k-jumlah" type="number" placeholder="Jumlah (Rp)" class="w-full border rounded-lg px-3 py-2"/>
          <button onclick="addKeu()" class="btn-primary w-full py-2.5">Simpan</button>
        </div>`)}</div>
    </div>`;
};
window.addKeu = async () => {
  const b = { jenis: el('k-jenis').value, arah: el('k-arah').value, keterangan: el('k-ket').value, jumlah: el('k-jumlah').value };
  if (!b.jumlah) return alert('Jumlah wajib diisi');
  await axios.post('/api/keuangan', b); go('keuangan');
};

// ---------- DONASI ----------
views.donasi = async () => {
  const { data } = await axios.get('/api/donasi');
  const cards = data.campaigns.map(d => {
    const pct = d.target ? Math.min(100, Math.round(d.terkumpul / d.target * 100)) : 0;
    return card(`<h3 class="font-bold text-brand">${d.judul}</h3>
      <p class="text-xs text-secondary mb-3">${d.deskripsi || ''}</p>
      <div class="flex justify-between text-sm mb-1"><span class="font-semibold text-emerald-700">${rupiah(d.terkumpul)}</span><span class="text-secondary">dari ${rupiah(d.target)}</span></div>
      <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div class="text-xs text-secondary mt-1">${pct}% tercapai</div>`, 'card-hover');
  }).join('');
  el('view').innerHTML = `
    <div class="grid md:grid-cols-2 gap-4 mb-5">${cards}</div>
    ${card(`<h3 class="font-bold text-brand mb-3"><i class="fa-solid fa-plus gold-text mr-2"></i>Buat Campaign Donasi</h3>
      <div class="grid sm:grid-cols-2 gap-2 text-sm">
        <input id="d-judul" placeholder="Judul campaign" class="border rounded-lg px-3 py-2"/>
        <input id="d-target" type="number" placeholder="Target (Rp)" class="border rounded-lg px-3 py-2"/>
        <input id="d-desk" placeholder="Deskripsi singkat" class="border rounded-lg px-3 py-2 sm:col-span-2"/>
        <button onclick="addDonasi()" class="btn-gold py-2.5 sm:col-span-2">Buat Campaign</button>
      </div>`)}`;
};
window.addDonasi = async () => {
  const b = { judul: el('d-judul').value, target: el('d-target').value, deskripsi: el('d-desk').value };
  if (!b.judul) return alert('Judul wajib diisi');
  await axios.post('/api/donasi', b); go('donasi');
};

// ---------- JADWAL ----------
views.jadwal = async () => {
  const { data } = await axios.get('/api/jadwal');
  const items = data.jadwal.map(j => `<div class="card p-4 card-hover flex items-center gap-4">
    <div class="w-12 h-12 rounded-xl emerald-bg text-white flex flex-col items-center justify-center text-xs"><i class="fa-solid ${j.jenis === 'tadarus' ? 'fa-book-quran' : j.jenis === 'event' ? 'fa-star' : 'fa-mosque'}"></i></div>
    <div class="flex-1"><div class="font-semibold text-brand">${j.judul}</div><div class="text-xs text-secondary">${j.tanggal || ''} · ${j.jam || ''} @ ${j.lokasi || '-'}</div></div>
    <span class="text-[10px] uppercase badge-enabler px-2 py-0.5 rounded-full">${j.jenis}</span>
  </div>`).join('');
  el('view').innerHTML = `<div class="grid lg:grid-cols-3 gap-5"><div class="lg:col-span-2 space-y-3">${items}</div>
    <div>${card(`<h3 class="font-bold text-brand mb-3"><i class="fa-solid fa-calendar-plus gold-text mr-2"></i>Tambah Agenda</h3>
      <div class="space-y-2 text-sm">
        <input id="j-judul" placeholder="Judul agenda" class="w-full border rounded-lg px-3 py-2"/>
        <select id="j-jenis" class="w-full border rounded-lg px-3 py-2"><option value="kajian">Kajian</option><option value="tadarus">Tadarus</option><option value="sholat">Sholat</option><option value="event">Event</option></select>
        <input id="j-tgl" type="date" class="w-full border rounded-lg px-3 py-2"/>
        <input id="j-jam" placeholder="Jam (cth: 07.30)" class="w-full border rounded-lg px-3 py-2"/>
        <input id="j-lok" placeholder="Lokasi" class="w-full border rounded-lg px-3 py-2"/>
        <button onclick="addJadwal()" class="btn-primary w-full py-2.5">Simpan</button>
      </div>`)}</div></div>`;
};
window.addJadwal = async () => {
  const b = { judul: el('j-judul').value, jenis: el('j-jenis').value, tanggal: el('j-tgl').value, jam: el('j-jam').value, lokasi: el('j-lok').value };
  if (!b.judul) return alert('Judul wajib diisi');
  await axios.post('/api/jadwal', b); go('jadwal');
};

// ---------- KURIKULUM ----------
views.kurikulum = async () => {
  const { data } = await axios.get('/api/kurikulum');
  const items = data.kurikulum.map(k => card(`<div class="flex items-start gap-3">
    <div class="w-10 h-10 rounded-lg emerald-bg text-white flex items-center justify-center"><i class="fa-solid fa-book-quran"></i></div>
    <div><div class="font-semibold text-brand">${k.kitab}</div><div class="text-xs text-secondary">${k.bab || ''} · ${k.pengampu || ''}</div><div class="text-xs gold-text mt-1"><i class="fa-regular fa-clock mr-1"></i>${k.jadwal_hari || ''} ${k.jam || ''}</div></div>
  </div>`, 'card-hover')).join('');
  el('view').innerHTML = `<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">${items}</div>`;
};

// ---------- KOMUNIKASI ----------
views.komunikasi = async () => {
  const { data } = await axios.get('/api/komunikasi');
  const log = data.komunikasi.map(k => `<div class="border-b py-3">
    <div class="flex justify-between"><span class="font-semibold text-brand text-sm"><i class="fa-brands fa-whatsapp text-green-600 mr-1"></i>${k.judul}</span><span class="text-xs text-secondary">${k.jumlah_target} penerima</span></div>
    <p class="text-xs text-secondary mt-1">${k.pesan}</p></div>`).join('');
  el('view').innerHTML = `<div class="grid lg:grid-cols-3 gap-5">
    <div class="lg:col-span-2">${card(`<h3 class="font-bold text-brand mb-2"><i class="fa-solid fa-clock-rotate-left gold-text mr-2"></i>Riwayat Broadcast</h3>${log || '<p class="text-xs text-secondary">Belum ada.</p>'}`)}</div>
    <div>${card(`<h3 class="font-bold text-brand mb-3"><i class="fa-solid fa-paper-plane gold-text mr-2"></i>Broadcast Baru</h3>
      <div class="space-y-2 text-sm">
        <input id="c-judul" placeholder="Judul" class="w-full border rounded-lg px-3 py-2"/>
        <textarea id="c-pesan" placeholder="Isi pesan…" rows="4" class="w-full border rounded-lg px-3 py-2"></textarea>
        <button onclick="addKom()" class="btn-gold w-full py-2.5"><i class="fa-brands fa-whatsapp mr-1"></i> Kirim ke Semua Wali</button>
      </div>`)}</div></div>`;
};
window.addKom = async () => {
  const b = { judul: el('c-judul').value, pesan: el('c-pesan').value };
  if (!b.pesan) return alert('Pesan wajib diisi');
  const { data } = await axios.post('/api/komunikasi', b);
  alert('Broadcast terkirim ke ' + data.target + ' wali santri (simulasi).'); go('komunikasi');
};

// init
renderNav();
go('home');
