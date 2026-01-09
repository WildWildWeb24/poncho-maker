export default function Sidebar() {
  return (
    <aside className="flex min-h-screen w-72 flex-col justify-between bg-[#1f1f1f] px-6 py-8 text-white shadow-[0_10px_40px_rgba(0,0,0,0.35)]">
      <div className="flex flex-col gap-8">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.25em] text-gray-400">Main</p>
          <h1 className="text-3xl font-bold leading-tight">Poncho Design</h1>
          <p className="text-sm text-gray-400">Build and preview your custom poncho.</p>
        </div>

        <nav className="flex flex-col gap-3">
          <button className="flex items-center gap-3 rounded-xl bg-[#4b8df7] px-4 py-3 text-left font-semibold text-white shadow-[0_10px_30px_rgba(75,141,247,0.35)] transition hover:translate-x-0.5 hover:bg-[#3f7bd8]">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 text-base">
              🎨
            </span>
            <div className="leading-tight">
              <span className="block text-sm text-white">Poncho Maker</span>
              <span className="text-xs text-white/80">Current workspace</span>
            </div>
          </button>

          <div className="rounded-xl border border-white/5 bg-white/5 px-4 py-3 text-sm text-gray-300">
            Choose images, colors, and export your poncho on the right.
          </div>
        </nav>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black text-lg font-semibold">
          N
        </div>
        <div className="leading-tight">
          <p className="text-xs uppercase tracking-[0.15em] text-gray-400">Project</p>
          <p className="text-sm font-semibold text-white">Poncho Maker</p>
        </div>
      </div>
    </aside>
  );
}
