export const DashboardPage = () => {
  return (
    <div class="min-h-screen flex">
      {/* Sidebar */}
      <aside class="sovereign-hero pattern-geo text-white w-64 flex-shrink-0 hidden md:flex flex-col">
        <a href="/" class="flex items-center gap-2.5 px-5 py-5 border-b border-emerald-700/40">
          <span class="text-2xl">🕌</span>
          <div>
            <div class="font-display text-xl font-bold leading-none">Nurani <span class="gold-text">AaaS</span></div>
            <div class="text-[10px] tracking-widest uppercase text-emerald-300">Dashboard</div>
          </div>
        </a>
        <nav id="sidebar-nav" class="flex-1 px-3 py-4 space-y-1 text-sm"></nav>
        <div class="px-5 py-4 border-t border-emerald-700/40 text-xs text-emerald-300">
          <div id="pesantren-name" class="font-semibold text-white">Memuat…</div>
          <div id="pesantren-meta"></div>
        </div>
      </aside>

      {/* Main */}
      <div class="flex-1 flex flex-col min-w-0">
        <header class="bg-white border-b border-[var(--color-ink-200)] px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 id="page-title" class="font-display text-2xl font-bold text-brand">Beranda</h1>
            <p id="page-sub" class="text-xs text-secondary">Ringkasan operasional pesantren</p>
          </div>
          <div class="flex items-center gap-3">
            <select id="mobile-nav" class="md:hidden border rounded-lg px-3 py-2 text-sm"></select>
            <a href="/" class="text-sm text-secondary hover:text-brand"><i class="fa-solid fa-house"></i></a>
          </div>
        </header>

        <main id="view" class="flex-1 p-6 overflow-auto"></main>
      </div>

      <script src="/static/app.js"></script>
    </div>
  )
}
