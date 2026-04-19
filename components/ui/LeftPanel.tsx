import { useRef } from "react";

interface LeftPanelProps {
  hasImage: boolean;
  onFile: (file: File) => void;
  brightness: number; setBrightness: (v: number) => void;
  contrast: number;   setContrast:   (v: number) => void;
  saturation: number; setSaturation: (v: number) => void;
  sharpness: number;  setSharpness:  (v: number) => void;
  onRemoveBg: () => void;
  isRemovingBg: boolean;
}

export function LeftPanel({
  hasImage, onFile,
  brightness, setBrightness,
  contrast, setContrast,
  saturation, setSaturation,
  sharpness, setSharpness,
  onRemoveBg, isRemovingBg,
}: LeftPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  };

  const sliders = [
    { label: "Brightness", val: brightness, set: setBrightness, min: -80, max: 80 },
    { label: "Contrast",   val: contrast,   set: setContrast,   min: -80, max: 80 },
    { label: "Saturation", val: saturation, set: setSaturation, min: -80, max: 80 },
    { label: "Sharpness",  val: sharpness,  set: setSharpness,  min: 0,   max: 5  },
  ];

  return (
    <div className="w-64 flex-shrink-0 border-r border-white/[0.06] bg-[#0f0f0f] flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-white/[0.06]">
        <span className="text-[10px] uppercase tracking-widest text-white/30">Source photo</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Upload zone */}
        <div
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="border border-dashed border-white/10 rounded-lg p-5 text-center cursor-pointer hover:border-white/20 hover:bg-white/[0.02] transition-all"
        >
          <input
            ref={fileInputRef} type="file" accept="image/*" className="hidden"
            onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
          />
          <div className="w-8 h-8 rounded-md bg-white/[0.04] flex items-center justify-center mx-auto mb-2">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1v8M3 5l4-4 4 4" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M1 10v1a2 2 0 002 2h8a2 2 0 002-2v-1" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-xs text-white/50 font-medium">{hasImage ? "Replace photo" : "Upload photo"}</p>
          <p className="text-[10px] text-white/20 mt-1">Any size · JPG, PNG, WEBP</p>
        </div>

        {/* Remove BG button */}
        {hasImage && (
          <button
            onClick={onRemoveBg}
            disabled={isRemovingBg}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isRemovingBg ? (
              <>
                <svg className="animate-spin" width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <circle cx="6" cy="6" r="5" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
                  <path d="M6 1a5 5 0 015 5" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <span className="text-xs text-white/40">Removing...</span>
              </>
            ) : (
              <>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <rect x="1" y="1" width="4" height="4" rx="0.75" fill="rgba(255,255,255,0.15)" />
                  <rect x="7" y="1" width="4" height="4" rx="0.75" fill="rgba(255,255,255,0.05)" />
                  <rect x="1" y="7" width="4" height="4" rx="0.75" fill="rgba(255,255,255,0.05)" />
                  <rect x="7" y="7" width="4" height="4" rx="0.75" fill="rgba(255,255,255,0.15)" />
                </svg>
                <span className="text-xs text-white/50 font-medium">Remove background</span>
              </>
            )}
          </button>
        )}

        {/* Adjustment sliders */}
        {hasImage && (
          <div>
            <p className="text-[10px] uppercase tracking-widest text-white/30 mb-3">Adjustments</p>
            <div className="space-y-4">
              {sliders.map(({ label, val, set, min, max }) => (
                <div key={label}>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs text-white/40">{label}</span>
                    <span className="text-xs font-medium text-white/60">{val}</span>
                  </div>
                  <input
                    type="range" min={min} max={max} value={val} step={1}
                    onChange={(e) => set(Number(e.target.value))}
                    className="w-full accent-[#d4b483]"
                    style={{ height: "3px" }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}