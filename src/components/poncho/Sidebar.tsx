type BrandKey = "azen" | "kahu";

interface SidebarProps {
  selectedBrand: BrandKey;
  onSelectBrand: (brand: BrandKey) => void;
}

const brands: Array<{ id: BrandKey; label: string }> = [
  { id: "azen", label: "Azen" },
  { id: "kahu", label: "KAHU" },
];

export default function Sidebar({ selectedBrand, onSelectBrand }: SidebarProps) {
  return (
    <aside className="flex w-full flex-col gap-6 bg-[#1f1f1f] px-6 py-6 text-white shadow-[0_10px_40px_rgba(0,0,0,0.35)] lg:min-h-screen lg:w-72 lg:justify-between lg:gap-8 lg:py-8">
      <div className="flex flex-col gap-6 lg:gap-8">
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

          <div className="space-y-2 rounded-xl border border-white/5 bg-white/5 p-3">
            <p className="text-xs uppercase tracking-[0.2em] text-gray-400">Brand</p>
            <div className="grid grid-cols-2 gap-2">
              {brands.map((brand) => {
                const isActive = selectedBrand === brand.id;
                return (
                  <button
                    key={brand.id}
                    onClick={() => onSelectBrand(brand.id)}
                    className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                      isActive
                        ? "bg-white text-black shadow-[0_10px_30px_rgba(255,255,255,0.12)]"
                        : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {brand.label}
                  </button>
                );
              })}
            </div>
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
