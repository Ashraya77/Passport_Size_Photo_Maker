import Image from "next/image";
import { SHEET_PRESETS } from "@/lib/passportLayout";
import type {
  CopyCount,
  PassportLayout,
  SheetSize,
} from "@/lib/passportLayout";

interface RightPanelProps {
  generated: boolean;
  generating: boolean;
  outputUrl: string;
  hasImage: boolean;
  layout: PassportLayout;
  sheetSize: SheetSize;
  copyCount: CopyCount;
  validCopyCounts: CopyCount[];
  onSheetSizeChange: (sheetSize: SheetSize) => void;
  onCopyCountChange: (count: CopyCount) => void;
  onGenerate: () => void;
  onDownload: () => void;
  onRecrop: () => void;
}

export function RightPanel({
  generated,
  generating,
  outputUrl,
  hasImage,
  layout,
  sheetSize,
  copyCount,
  validCopyCounts,
  onSheetSizeChange,
  onCopyCountChange,
  onGenerate,
  onDownload,
  onRecrop,
}: RightPanelProps) {
  const paper = SHEET_PRESETS[sheetSize];
  const { photo, grid } = layout;

  return (
    <div className="w-52 shrink-0 border-l border-white/6 bg-[#0f0f0f] flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-white/6">
        <span className="text-[10px] uppercase tracking-widest text-white/30">Output preview</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <p className="text-[10px] text-white/25 text-center mb-2">
          {paper.label} | {paper.widthMm} | {paper.heightMm} mm | {layout.dpi} DPI
        </p>
        <div className="bg-white rounded-md p-1.5 mb-4">
          <div
            className="relative w-full overflow-hidden rounded-[4px] bg-[#f3f1eb]"
            style={{ aspectRatio: paper.widthPx + " / " + paper.heightPx }}
          >
            {generated && outputUrl ? (
              <Image
                src={outputUrl}
                alt={"Generated " + paper.label + " passport sheet"}
                fill
                unoptimized
                sizes="208px"
                className="object-contain"
              />
            ) : (
              <div
                className="grid h-full w-full gap-[3px] p-[3px]"
                style={{
                  gridTemplateColumns: "repeat(" + grid.columns + ", minmax(0, 1fr))",
                  gridTemplateRows: "repeat(" + grid.rows + ", minmax(0, 1fr))",
                }}
              >
                {Array.from({ length: grid.slots }).map((_, i) => (
                  <div
                    key={i}
                    className={"rounded-[2px] " + (i < grid.count ? "bg-[#e8e4de]" : "bg-transparent")}
                    style={{ aspectRatio: photo.widthPx + " / " + photo.heightPx }}
                  >
                    {i < grid.count && (
                      <div className="flex h-full w-full items-end justify-center bg-gradient-to-b from-[#d0cbc3] to-[#b8b3aa]">
                        <div className="h-2/3 w-3/4 rounded-t-full bg-[#c4bfb8]" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2 mb-4">
          {[
            ["Photos", grid.count + " x passport"],
            ["Paper", paper.label],
            ["Resolution", paper.widthPx + " x " + paper.heightPx],
            ["Format", "PNG"],
            ["DPI", String(layout.dpi)],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between items-center">
              <span className="text-[11px] text-white/25">{k}</span>
              <span className="text-[11px] text-white/50 font-medium">{v}</span>
            </div>
          ))}
        </div>
        <div className="rounded-md bg-white/[0.03] border border-white/[0.05] p-2.5">
          <p className="text-[10px] text-white/25 leading-relaxed">
            Each photo {photo.widthPx} x {photo.heightPx} px. {layout.margin.mm} mm margins. Ready for lab print.
          </p>
        </div>
      </div>

      <div className="p-3 border-t border-white/[0.06] space-y-2">
        {hasImage && (
          <div className="space-y-3 pb-1">
            <div>
              <label className="mb-1.5 block text-[10px] uppercase tracking-widest text-white/30">Sheet size</label>
              <select
                value={sheetSize}
                onChange={(event) => onSheetSizeChange(event.target.value as SheetSize)}
                className="w-full rounded-md border border-white/10 bg-white/[0.04] px-2 py-2 text-xs text-white/70 outline-none transition-colors hover:border-white/20 focus:border-[#d4b483]"
              >
                {Object.entries(SHEET_PRESETS).map(([key, preset]) => (
                  <option key={key} value={key} className="bg-[#171717]">
                    {preset.label} | {preset.widthPx} x {preset.heightPx} px
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="mb-1.5 block text-[10px] uppercase tracking-widest text-white/30">Copies</span>
              <div className="grid grid-cols-3 gap-1">
                {validCopyCounts.map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => onCopyCountChange(count)}
                    className={"rounded px-1 py-1.5 text-xs transition-colors " + (copyCount === count ? "bg-[#d4b483] text-[#0a0a0a]" : "border border-white/10 text-white/45 hover:border-white/20 hover:text-white/70")}
                  >
                    {count}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[10px] text-white/25">Choose how many of the nine fixed slots to fill.</p>
            </div>
          </div>
        )}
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
