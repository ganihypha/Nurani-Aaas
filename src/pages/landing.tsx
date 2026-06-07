import { AGENTS } from '../types'

export const LandingPage = () => {
  return (
    <main>
      {/* Header */}
      <header class="sovereign-hero pattern-geo text-white">
        <nav class="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <span class="text-3xl">🕌</span>
            <div>
              <div class="font-display text-2xl font-bold leading-none">Nurani <span class="gold-text">AaaS</span></div>
              <div class="text-[11px] tracking-widest uppercase text-emerald-200">Sovereign Ecosystem</div>
            </div>
          </div>
          <a href="/app" class="btn-gold px-5 py-2.5 text-sm">Buka Dashboard <i class="fa-solid fa-arrow-right ml-1"></i></a>
        </nav>

        <section id="hero" class="max-w-6xl mx-auto px-6 pt-12 pb-24 text-center">
          <p class="font-arabic text-2xl gold-text mb-3">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
          <h1 class="font-display text-5xl md:text-6xl font-bold leading-tight mb-5">
            Asisten Digital Berdaulat<br/>untuk <span class="gold-text">Pesantren Indonesia</span>
          </h1>
          <p class="text-lg text-emerald-100 max-w-2xl mx-auto mb-9">
            7 agen cerdas yang membantu operasional pesantren — santri, kurikulum, keuangan,
            donasi, komunikasi, jadwal, dan administrasi. Edge-native, cepat, dan amanah.
          </p>
          <div class="flex flex-wrap gap-4 justify-center">
            <a href="/app" class="btn-gold px-7 py-3.5 text-base">Coba Dashboard Demo</a>
            <a href="#agents" class="px-7 py-3.5 text-base border border-emerald-400/40 rounded-xl hover:bg-white/10 transition">Lihat 7 Agen</a>
          </div>
          <div class="gold-rule max-w-md mx-auto mt-14"></div>
          <div class="flex flex-wrap justify-center gap-x-10 gap-y-3 mt-8 text-sm text-emerald-200">
            <span><i class="fa-solid fa-bolt gold-text mr-2"></i>Cloudflare Edge-Native</span>
            <span><i class="fa-solid fa-shield-halved gold-text mr-2"></i>Multi-tenant Aman</span>
            <span><i class="fa-solid fa-mosque gold-text mr-2"></i>Sharia-respectful</span>
            <span><i class="fa-solid fa-hand-holding-heart gold-text mr-2"></i>MoR Duitku</span>
          </div>
        </section>
      </header>

      {/* Wedge */}
      <section class="max-w-6xl mx-auto px-6 py-16">
        <div class="grid md:grid-cols-2 gap-6">
          <div class="card p-8 card-hover">
            <div class="text-sm font-bold text-emerald-700 uppercase tracking-wide mb-2"><i class="fa-solid fa-trophy gold-text mr-2"></i>Wedge Utama</div>
            <h3 class="font-display text-3xl font-bold text-brand mb-3">W8 — Pesantren Digital Ops</h3>
            <p class="text-secondary">Digitalisasi penuh operasional harian pesantren: manajemen santri, keuangan & SPP, donasi, kurikulum kitab kuning, jadwal kajian, dan komunikasi wali santri.</p>
          </div>
          <div class="card p-8 card-hover">
            <div class="text-sm font-bold text-gold-700 uppercase tracking-wide mb-2" style="color:var(--text-accent)"><i class="fa-solid fa-book-quran mr-2"></i>Wedge Pendukung</div>
            <h3 class="font-display text-3xl font-bold text-brand mb-3">W1 — Tadarus Platform</h3>
            <p class="text-secondary">Koordinasi tadarus berjamaah "One Week One Juz", tracking hafalan santri, dan reminder otomatis — terintegrasi dengan agenda pesantren.</p>
          </div>
        </div>
      </section>

      {/* Agents */}
      <section id="agents" class="bg-white py-16 border-y border-[var(--color-ink-200)]">
        <div class="max-w-6xl mx-auto px-6">
          <div class="text-center mb-12">
            <h2 class="font-display text-4xl font-bold text-brand mb-3">7 Agen — Preset B: All-Pesantren Ops</h2>
            <p class="text-secondary max-w-2xl mx-auto">Bukan sekadar formulir. Setiap agen adalah peran pesantren riil yang di-AI-kan, dengan mode <em>human-in-the-loop</em> — kyai & ustadz tetap memegang kendali penuh.</p>
            <div class="gold-rule max-w-xs mx-auto mt-6"></div>
          </div>
          <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {AGENTS.map(a => (
              <article class="card p-6 card-hover">
                <div class="flex items-start justify-between mb-3">
                  <div class="w-12 h-12 rounded-xl emerald-bg flex items-center justify-center text-white text-xl">
                    <i class={`fa-solid ${a.icon}`}></i>
                  </div>
                  <span class={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${a.tier === 'core' ? 'badge-core' : a.tier === 'enabler' ? 'badge-enabler' : 'badge-system'}`}>{a.tier}</span>
                </div>
                <h3 class="font-bold text-lg text-brand mb-1">{a.id} · {a.name}</h3>
                <p class="text-sm text-secondary mb-3">{a.purpose}</p>
                <ul class="text-xs text-secondary space-y-1">
                  {a.capabilities.map(cap => (
                    <li><i class="fa-solid fa-check gold-text mr-1.5"></i>{cap}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section class="sovereign-hero text-white py-20 text-center">
        <div class="max-w-3xl mx-auto px-6">
          <h2 class="font-display text-4xl font-bold mb-4">Mari mulai dengan dashboard demo</h2>
          <p class="text-emerald-100 mb-8">Jelajahi data Pesantren Al-Hidayah (demo) dan jalankan ketujuh agen secara langsung.</p>
          <a href="/app" class="btn-gold px-8 py-4 text-base inline-block">Buka Dashboard <i class="fa-solid fa-arrow-right ml-1"></i></a>
        </div>
      </section>

      <footer class="emerald-bg text-emerald-200 py-8 text-center text-sm">
        <p>🕌 Nurani AaaS · SparkMind Sovereign Ecosystem · Cloudflare-native</p>
        <p class="text-emerald-400/70 mt-1">Owner: Reza Estes / Haidar Faras + Gyss (spousal 50/50)</p>
      </footer>
    </main>
  )
}
