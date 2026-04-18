import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white overflow-hidden font-['DM_Sans',sans-serif]">
      {/* Grid background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Glow blob */}
      <div
        className="fixed top-[-20%] left-[50%] translate-x-[-50%] w-[700px] h-[500px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse, rgba(220,200,150,0.08) 0%, transparent 70%)",
          filter: "blur(40px)",
        }}
      />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-sm bg-[#d4b483] flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="1" y="1" width="5" height="6" rx="1" fill="#0a0a0a" />
              <rect x="8" y="1" width="5" height="6" rx="1" fill="#0a0a0a" />
              <rect x="1" y="9" width="5" height="4" rx="1" fill="#0a0a0a" />
              <rect x="8" y="9" width="5" height="4" rx="1" fill="#0a0a0a" />
            </svg>
          </div>
          <span className="text-sm font-medium tracking-wide text-white/80">
            PassportPrint
          </span>
        </div>
        <Link
          href="/studio"
          className="text-sm px-4 py-2 rounded-md border border-white/10 text-white/60 hover:text-white hover:border-white/20 transition-all duration-200"
        >
          Open Studio
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-8 pt-24 pb-20">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#d4b483]/20 bg-[#d4b483]/5 mb-8">
            <div className="w-1.5 h-1.5 rounded-full bg-[#d4b483]" />
            <span className="text-xs text-[#d4b483]/80 tracking-widest uppercase">
              Photo Studio Tool
            </span>
          </div>

          <h1
            className="text-[72px] leading-[1.0] font-light mb-6 tracking-tight"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Passport photos.
            <br />
            <span className="text-white/30">Done right.</span>
          </h1>

          <p className="text-white/40 text-lg font-light leading-relaxed max-w-xl mb-12">
            Upload any photo, crop to the exact passport ratio, adjust, and
            generate a print-ready A6 sheet with 9 photos — in under a minute.
          </p>

          <div className="flex items-center gap-4">
            <Link
              href="/studio"
              className="group flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#d4b483] text-[#0a0a0a] text-sm font-medium hover:bg-[#e0c494] transition-colors duration-200"
            >
              Open the studio
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                className="group-hover:translate-x-0.5 transition-transform"
              >
                <path
                  d="M2 7h10M8 3l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
            <span className="text-white/20 text-sm">No signup. Free to use.</span>
          </div>
        </div>

        {/* Visual mockup */}
        <div className="mt-20 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0a0a0a] z-10 pointer-events-none bottom-0 top-[60%]" />
          <div className="border border-white/[0.06] rounded-xl overflow-hidden bg-[#111] shadow-2xl">
            {/* fake toolbar */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06] bg-[#0f0f0f]">
              <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
              <div className="ml-4 flex-1 h-5 rounded bg-white/[0.04] max-w-xs" />
            </div>
            {/* fake studio UI */}
            <div className="flex h-80">
              {/* left panel */}
              <div className="w-64 border-r border-white/[0.06] p-4 flex flex-col gap-3">
                <div className="h-3 w-20 rounded bg-white/[0.06]" />
                <div className="flex-1 rounded-lg border-2 border-dashed border-white/[0.06] flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-8 h-8 rounded-lg bg-white/[0.04] mx-auto mb-2 flex items-center justify-center">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path
                          d="M8 3v10M3 8h10"
                          stroke="rgba(255,255,255,0.2)"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                    <div className="h-2 w-16 rounded bg-white/[0.04] mx-auto" />
                  </div>
                </div>
                <div className="space-y-2">
                  {["Brightness", "Contrast", "Saturation"].map((l) => (
                    <div key={l}>
                      <div className="h-2 w-14 rounded bg-white/[0.04] mb-1.5" />
                      <div className="h-1.5 rounded-full bg-white/[0.06] relative overflow-hidden">
                        <div
                          className="absolute left-0 top-0 bottom-0 rounded-full bg-[#d4b483]/40"
                          style={{ width: l === "Brightness" ? "55%" : l === "Contrast" ? "40%" : "65%" }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* center canvas */}
              <div className="flex-1 bg-[#0d0d0d] flex items-center justify-center relative">
                <div className="relative">
                  {/* fake photo */}
                  <div className="w-44 h-56 rounded bg-gradient-to-br from-white/[0.08] to-white/[0.03] border border-white/[0.08] relative overflow-hidden">
                    <div className="absolute inset-0 flex items-end justify-center pb-4">
                      <div className="w-20 h-24 rounded-t-full bg-white/[0.06]" />
                    </div>
                    <div className="absolute top-6 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white/[0.08]" />
                    {/* crop overlay */}
                    <div className="absolute inset-2 border-2 border-[#d4b483]/60 rounded-sm">
                      <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-[#d4b483]" />
                      <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-[#d4b483]" />
                      <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-[#d4b483]" />
                      <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-[#d4b483]" />
                    </div>
                  </div>
                </div>
              </div>
              {/* right: A6 preview */}
              <div className="w-48 border-l border-white/[0.06] p-4">
                <div className="h-2 w-12 rounded bg-white/[0.04] mb-3" />
                <div className="bg-white/[0.04] rounded-md p-2 border border-white/[0.06]">
                  <div className="grid grid-cols-3 gap-1">
                    {Array.from({ length: 9 }).map((_, i) => (
                      <div
                        key={i}
                        className="aspect-[35/45] rounded-sm bg-gradient-to-br from-white/[0.08] to-white/[0.04] relative overflow-hidden"
                      >
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-2/3 rounded-t-full bg-white/[0.06]" />
                        <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white/[0.08]" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-3 h-6 rounded bg-[#d4b483]/20 border border-[#d4b483]/20 flex items-center justify-center">
                  <div className="h-1.5 w-12 rounded bg-[#d4b483]/40" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-6xl mx-auto px-8 py-24">
        <div className="grid grid-cols-3 gap-px bg-white/[0.04] rounded-xl overflow-hidden border border-white/[0.04]">
          {[
            {
              icon: "⬡",
              title: "Any image, any size",
              desc: "Upload photos from any camera — DSLR, phone, scanner. We handle the resolution.",
            },
            {
              icon: "◻",
              title: "Locked 35×45mm crop",
              desc: "Crop box is fixed to passport ratio. Drag, position, done. No freehand guessing.",
            },
            {
              icon: "▦",
              title: "Print-ready A6 output",
              desc: "9 photos tiled at 300 DPI. Drop the file straight to your printer or send to lab.",
            },
          ].map((f) => (
            <div key={f.title} className="bg-[#0f0f0f] p-8">
              <div className="text-2xl mb-4 text-[#d4b483]/60">{f.icon}</div>
              <h3 className="text-sm font-medium text-white/80 mb-2">{f.title}</h3>
              <p className="text-sm text-white/30 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 max-w-6xl mx-auto px-8 py-8 border-t border-white/[0.04] flex items-center justify-between">
        <span className="text-xs text-white/20">PassportPrint — for photo studios</span>
        <Link
          href="/studio"
          className="text-xs text-[#d4b483]/60 hover:text-[#d4b483] transition-colors"
        >
          Open studio →
        </Link>
      </footer>
    </main>
  );
}