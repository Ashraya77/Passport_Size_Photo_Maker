import Image from "next/image";
import { PASSPORT_LAYOUT } from "@/lib/passportLayout";

interface RightPanelProps {
  generated: boolean;
  generating: boolean;
  outputUrl: string;
  hasImage: boolean;
  onGenerate: () => void;
  onDownload: () => void;
  onRecrop: () => void;
}

export function RightPanel({ generated, generating, outputUrl, hasImage, onGenerate, onDownload, onRecrop }: RightPanelProps) {
  return (
    <div className="w-52 shrink-0 border-l border-white/6 bg-[#0f0f0f] flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-white/6">
        <span className="text-[10px] uppercase tracking-widest text-white/30">Output preview</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <p className="text-[10px] text-white/25 text-center mb-2">
          A6 · {PASSPORT_LAYOUT.paper.widthMm} × {PASSPORT_LAYOUT.paper.heightMm} mm · {PASSPORT_LAYOUT.dpi} DPI
        </p>
        <div className="bg-white rounded-md p-1.5 mb-4">
          <div
            className="relative w-full overflow-hidden rounded-[4px] bg-[#f3f1eb]"
            style={{
              aspectRatio: `${PASSPORT_LAYOUT.paper.widthPx} / ${PASSPORT_LAYOUT.paper.heightPx}`,
            }}
          >
            {generated && outputUrl ? (
              <Image
                src={outputUrl}
                alt="Generated A6 passport sheet"
                fill
                unoptimized
                sizes="208px"
                className="object-contain"
              />
            ) : (
              <div className="grid h-full w-full grid-cols-3 gap-[3px] p-[3px]">
                {Array.from({ length: PASSPORT_LAYOUT.grid.count }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-[2px] bg-[#e8e4de]"
                    style={{
                      aspectRatio: `${PASSPORT_LAYOUT.photo.widthMm} / ${PASSPORT_LAYOUT.photo.heightMm}`,
                    }}
                  >
                    <div className="flex h-full w-full items-end justify-center bg-gradient-to-b from-[#d0cbc3] to-[#b8b3aa]">
                      <div className="h-2/3 w-3/4 rounded-t-full bg-[#c4bfb8]" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2 mb-4">
          {[
            ["Photos", `${PASSPORT_LAYOUT.grid.count} × passport`],
            ["Paper", "A6"],
            ["Resolution", `${PASSPORT_LAYOUT.paper.widthPx} × ${PASSPORT_LAYOUT.paper.heightPx}`],
            ["Format", "PNG"],
            ["DPI", `${PASSPORT_LAYOUT.dpi}`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between items-center">
              <span className="text-[11px] text-white/25">{k}</span>
              <span className="text-[11px] text-white/50 font-medium">{v}</span>
            </div>
          ))}
        </div>
        <div className="rounded-md bg-white/[0.03] border border-white/[0.05] p-2.5">
          <p className="text-[10px] text-white/25 leading-relaxed">
            Each photo {PASSPORT_LAYOUT.photo.widthPx} × {PASSPORT_LAYOUT.photo.heightPx} px. {PASSPORT_LAYOUT.margin.mm}mm margins. Ready for lab print.
          </p>
        </div>
      </div>

      <div className="p-3 border-t border-white/[0.06] space-y-2">
        {!generated ? (
          <button onClick={onGenerate} disabled={!hasImage || generating} className="w-full py-2.5 text-sm font-medium rounded-md bg-[#d4b483] text-[#0a0a0a] hover:bg-[#e0c494] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
            {generating ? "Generating..." : "Generate & download"}
          </button>
        ) : (
          <>
            <button onClick={onDownload} className="w-full py-2.5 text-sm font-medium rounded-md bg-[#d4b483] text-[#0a0a0a] hover:bg-[#e0c494] transition-colors">Download PNG</button>
            <button onClick={onRecrop} className="w-full py-2 text-xs rounded-md border border-white/10 text-white/40 hover:text-white/60 hover:border-white/20 transition-all">Re-crop</button>
          </>
        )}
      </div>
    </div>
  );
}
