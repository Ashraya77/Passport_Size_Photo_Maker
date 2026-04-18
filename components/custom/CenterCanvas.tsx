import { useRef, useEffect, useCallback } from "react";
import { CropBox } from "@/hooks/useCropBox";

interface CenterCanvasProps {
  image: HTMLImageElement | null;
  cropBox: CropBox;
  displayScale: number;
  zoom: number;
  brightness: number;
  contrast: number;
  saturation: number;
  onFile: (file: File) => void;
  onMouseDown: (
    e: React.MouseEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement,
    image: HTMLImageElement,
    displayScale: number,
    zoom: number,
  ) => void;
  onMouseMove: (
    e: React.MouseEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement,
  ) => void;
  onMouseUp: () => void;
  getCursor: (
    e: React.MouseEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement,
  ) => string;
  onZoomChange: (v: number) => void;
  onResetCrop: () => void;
}

export function CenterCanvas({
  image,
  cropBox,
  displayScale,
  zoom,
  brightness,
  contrast,
  saturation,
  onFile,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  getCursor,
  onZoomChange,
  onResetCrop,
}: CenterCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scale = displayScale * (zoom / 100);
    const dw = image.naturalWidth * scale;
    const dh = image.naturalHeight * scale;
    canvas.width = dw;
    canvas.height = dh;

    ctx.filter = `brightness(${1 + brightness / 100}) contrast(${1 + contrast / 100}) saturate(${1 + saturation / 100})`;
    ctx.drawImage(image, 0, 0, dw, dh);
    ctx.filter = "none";

    const cb = cropBox;
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, dw, cb.y);
    ctx.fillRect(0, cb.y, cb.x, cb.h);
    ctx.fillRect(cb.x + cb.w, cb.y, dw - cb.x - cb.w, cb.h);
    ctx.fillRect(0, cb.y + cb.h, dw, dh - cb.y - cb.h);

    ctx.strokeStyle = "#d4b483";
    ctx.lineWidth = 2;
    ctx.strokeRect(cb.x, cb.y, cb.w, cb.h);

    ctx.strokeStyle = "rgba(212,180,131,0.35)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cb.x + (cb.w / 3) * i, cb.y);
      ctx.lineTo(cb.x + (cb.w / 3) * i, cb.y + cb.h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cb.x, cb.y + (cb.h / 3) * i);
      ctx.lineTo(cb.x + cb.w, cb.y + (cb.h / 3) * i);
      ctx.stroke();
    }

    const cs = 14;
    ctx.fillStyle = "#d4b483";
    [
      [cb.x, cb.y],
      [cb.x + cb.w - cs, cb.y],
      [cb.x, cb.y + cb.h - cs],
      [cb.x + cb.w - cs, cb.y + cb.h - cs],
    ].forEach(([cx, cy]) => {
      ctx.fillRect(cx, cy, cs, cs);
    });
  }, [image, displayScale, zoom, cropBox, brightness, contrast, saturation]);

  useEffect(() => {
    draw();
  }, [draw]);

  // Expose containerRef for parent to measure
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  };

  return (
    <div
      ref={containerRef}
      className="flex-1 bg-[#1a1a1a] flex flex-col items-center justify-center relative overflow-hidden"
    >
      {!image ? (
        <div
          onClick={() => document.getElementById("center-file-input")?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="flex flex-col items-center gap-3 cursor-pointer group"
        >
          <input
            id="center-file-input"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
          />
          <div className="w-16 h-16 rounded-xl border-2 border-dashed border-white/10 group-hover:border-white/20 flex items-center justify-center transition-all">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 4v12M6 8l6-4 6 4"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 17v1a3 3 0 003 3h10a3 3 0 003-3v-1"
                stroke="rgba(255,255,255,0.15)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <p className="text-sm text-white/30 group-hover:text-white/50 transition-colors">
            Drop a photo or click to upload
          </p>
        </div>
      ) : (
        <>
          <div className="flex-1 w-full flex items-center justify-center overflow-auto p-8">
            <canvas
              ref={canvasRef}
              onMouseDown={(e) => {
                if (canvasRef.current && image) {
                  onMouseDown(e, canvasRef.current, image, displayScale, zoom);
                }
              }}
              onMouseMove={(e) => {
                if (canvasRef.current) {
                  onMouseMove(e, canvasRef.current);
                  canvasRef.current.style.cursor = getCursor(
                    e,
                    canvasRef.current,
                  );
                }
              }}
              onMouseUp={onMouseUp}
              onMouseLeave={onMouseUp}
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
                borderRadius: "4px",
                boxShadow: "0 0 0 1px rgba(255,255,255,0.06)",
              }}
            />
          </div>
          <div className="w-full px-4 py-2.5 border-t border-white/[0.06] bg-[#141414] flex items-center justify-between gap-4 flex-shrink-0">
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-white/30">Zoom</span>
              <input
                type="range"
                min={50}
                max={200}
                value={zoom}
                step={1}
                onChange={(e) => onZoomChange(Number(e.target.value))}
                className="w-24 accent-[#d4b483]"
                style={{ height: "3px" }}
              />
              <span className="text-[11px] text-white/50 min-w-[36px]">
                {zoom}%
              </span>
            </div>
            <button
              onClick={onResetCrop}
              className="text-[11px] px-3 py-1.5 rounded-md border border-white/10 text-white/40 hover:text-white/60 hover:border-white/20 transition-all"
            >
              Reset crop
            </button>
            <span className="text-[11px] text-white/20 hidden md:block">
              Drag corners to resize · Drag inside to move
            </span>
          </div>
        </>
      )}
    </div>
  );
}
