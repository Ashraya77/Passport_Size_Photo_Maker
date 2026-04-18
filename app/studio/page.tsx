"use client";

import { useRef, useState, useEffect, useCallback } from "react";

const PASSPORT_RATIO = 35 / 45;
const DPI = 300;
const MM2PX = DPI / 25.4;
const A6_W = Math.round(105 * MM2PX); // 1240px
const A6_H = Math.round(148 * MM2PX); // 1748px
const PP_W = Math.round(35 * MM2PX);  // 413px
const PP_H = Math.round(45 * MM2PX);  // 531px
const MARGIN = Math.round(3 * MM2PX); // 35px

interface CropBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

type DragMode = "move" | "tl" | "tr" | "bl" | "br" | null;

export default function StudioPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [fileSize, setFileSize] = useState<string>("");
  const [zoom, setZoom] = useState(100);
  const [cropBox, setCropBox] = useState<CropBox>({ x: 0, y: 0, w: 0, h: 0 });
  const [displayScale, setDisplayScale] = useState(1);
  const [canvasOffset, setCanvasOffset] = useState({ x: 0, y: 0 });

  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [saturation, setSaturation] = useState(0);
  const [sharpness, setSharpness] = useState(0);

  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [outputUrl, setOutputUrl] = useState<string>("");

  const dragRef = useRef<{
    mode: DragMode;
    startX: number;
    startY: number;
    origBox: CropBox;
  } | null>(null);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = image;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scale = displayScale * (zoom / 100);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    canvas.width = dw;
    canvas.height = dh;

    ctx.filter = `brightness(${1 + brightness / 100}) contrast(${1 + contrast / 100}) saturate(${1 + saturation / 100})`;
    ctx.drawImage(img, 0, 0, dw, dh);
    ctx.filter = "none";

    // dark overlay outside crop
    const cb = cropBox;
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, dw, cb.y);
    ctx.fillRect(0, cb.y, cb.x, cb.h);
    ctx.fillRect(cb.x + cb.w, cb.y, dw - cb.x - cb.w, cb.h);
    ctx.fillRect(0, cb.y + cb.h, dw, dh - cb.y - cb.h);

    // crop border
    ctx.strokeStyle = "#d4b483";
    ctx.lineWidth = 2;
    ctx.strokeRect(cb.x, cb.y, cb.w, cb.h);

    // rule of thirds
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

    // corners
    const cs = 14;
    ctx.fillStyle = "#d4b483";
    [[cb.x, cb.y], [cb.x + cb.w - cs, cb.y], [cb.x, cb.y + cb.h - cs], [cb.x + cb.w - cs, cb.y + cb.h - cs]].forEach(([cx, cy]) => {
      ctx.fillRect(cx, cy, cs, cs);
    });
  }, [image, displayScale, zoom, cropBox, brightness, contrast, saturation]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const initCrop = useCallback((img: HTMLImageElement, scale: number, z: number) => {
    const s = scale * (z / 100);
    const dw = img.naturalWidth * s;
    const dh = img.naturalHeight * s;
    const cropH = dh * 0.75;
    const cropW = cropH * PASSPORT_RATIO;
    const cx = (dw - cropW) / 2;
    const cy = (dh - cropH) / 2;
    setCropBox({ x: cx, y: cy, w: cropW, h: cropH });
  }, []);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setFileName(file.name);
    setFileSize((file.size / (1024 * 1024)).toFixed(1) + " MB");
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImage(img);
      setGenerated(false);
      setOutputUrl("");

      const container = containerRef.current;
      if (!container) return;
      const maxW = container.clientWidth - 80;
      const maxH = container.clientHeight - 80;
      const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight, 1);
      setDisplayScale(scale);
      setZoom(100);
      initCrop(img, scale, 100);
    };
    img.src = url;
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const getHitArea = (x: number, y: number, cb: CropBox): DragMode => {
    const cs = 20;
    if (x >= cb.x && x <= cb.x + cs && y >= cb.y && y <= cb.y + cs) return "tl";
    if (x >= cb.x + cb.w - cs && x <= cb.x + cb.w && y >= cb.y && y <= cb.y + cs) return "tr";
    if (x >= cb.x && x <= cb.x + cs && y >= cb.y + cb.h - cs && y <= cb.y + cb.h) return "bl";
    if (x >= cb.x + cb.w - cs && x <= cb.x + cb.w && y >= cb.y + cb.h - cs && y <= cb.y + cb.h) return "br";
    if (x >= cb.x && x <= cb.x + cb.w && y >= cb.y && y <= cb.y + cb.h) return "move";
    return null;
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasCoords(e);
    const mode = getHitArea(x, y, cropBox);
    if (!mode) return;
    dragRef.current = { mode, startX: x, startY: y, origBox: { ...cropBox } };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!dragRef.current || !image) return;
    const { x, y } = getCanvasCoords(e);
    const { mode, startX, startY, origBox } = dragRef.current;
    const dx = x - startX;
    const dy = y - startY;
    const s = displayScale * (zoom / 100);
    const maxW = image.naturalWidth * s;
    const maxH = image.naturalHeight * s;

    setCropBox((prev) => {
      let { x: bx, y: by, w: bw, h: bh } = origBox;

      if (mode === "move") {
        bx = Math.max(0, Math.min(maxW - bw, origBox.x + dx));
        by = Math.max(0, Math.min(maxH - bh, origBox.y + dy));
      } else {
        // resize locked to ratio
        const minSize = 60;
        if (mode === "br") {
          bw = Math.max(minSize, origBox.w + dx);
          bh = bw / PASSPORT_RATIO;
        } else if (mode === "tr") {
          bw = Math.max(minSize, origBox.w + dx);
          bh = bw / PASSPORT_RATIO;
          by = origBox.y + origBox.h - bh;
        } else if (mode === "bl") {
          bw = Math.max(minSize, origBox.w - dx);
          bh = bw / PASSPORT_RATIO;
          bx = origBox.x + origBox.w - bw;
        } else if (mode === "tl") {
          bw = Math.max(minSize, origBox.w - dx);
          bh = bw / PASSPORT_RATIO;
          bx = origBox.x + origBox.w - bw;
          by = origBox.y + origBox.h - bh;
        }
        bx = Math.max(0, Math.min(maxW - bw, bx));
        by = Math.max(0, Math.min(maxH - bh, by));
        bw = Math.min(bw, maxW - bx);
        bh = bw / PASSPORT_RATIO;
      }

      return { x: bx, y: by, w: bw, h: bh };
    });
  };

  const handleMouseUp = () => { dragRef.current = null; };

  const handleZoom = (val: number) => {
    if (!image) return;
    setZoom(val);
    initCrop(image, displayScale, val);
  };

  const resetCrop = () => {
    if (!image) return;
    initCrop(image, displayScale, zoom);
  };

  const getCursorStyle = (e: React.MouseEvent<HTMLCanvasElement>): string => {
    const { x, y } = getCanvasCoords(e);
    const mode = getHitArea(x, y, cropBox);
    if (mode === "move") return "move";
    if (mode === "tl" || mode === "br") return "nwse-resize";
    if (mode === "tr" || mode === "bl") return "nesw-resize";
    return "crosshair";
  };

  const generate = async () => {
    if (!image) return;
    setGenerating(true);

    await new Promise((r) => setTimeout(r, 50));

    const offscreen = document.createElement("canvas");
    offscreen.width = A6_W;
    offscreen.height = A6_H;
    const ctx = offscreen.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, A6_W, A6_H);

    const s = displayScale * (zoom / 100);
    const srcX = cropBox.x / s;
    const srcY = cropBox.y / s;
    const srcW = cropBox.w / s;
    const srcH = cropBox.h / s;

    ctx.filter = `brightness(${1 + brightness / 100}) contrast(${1 + contrast / 100}) saturate(${1 + saturation / 100})`;

    let col = 0, row = 0;
    for (let i = 0; i < 9; i++) {
      const dx = MARGIN + col * (PP_W + MARGIN);
      const dy = MARGIN + row * (PP_H + MARGIN);
      ctx.drawImage(image, srcX, srcY, srcW, srcH, dx, dy, PP_W, PP_H);
      col++;
      if (col >= 3) { col = 0; row++; }
    }

    ctx.filter = "none";
    const url = offscreen.toDataURL("image/png");
    setOutputUrl(url);
    setGenerating(false);
    setGenerated(true);
  };

  const download = () => {
    const a = document.createElement("a");
    a.href = outputUrl;
    a.download = `passport_a6_${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="flex flex-col h-screen bg-[#111] text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* Topbar */}
      <div className="flex items-center justify-between px-4 h-12 border-b border-white/[0.06] bg-[#0f0f0f] flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-[4px] bg-[#d4b483] flex items-center justify-center flex-shrink-0">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <rect x="0.5" y="0.5" width="4" height="5" rx="1" fill="#0a0a0a" />
              <rect x="6.5" y="0.5" width="4" height="5" rx="1" fill="#0a0a0a" />
              <rect x="0.5" y="7" width="4" height="4" rx="1" fill="#0a0a0a" />
              <rect x="6.5" y="7" width="4" height="4" rx="1" fill="#0a0a0a" />
            </svg>
          </div>
          <span className="text-sm font-medium text-white/80">PassportPrint</span>
          {fileName && (
            <>
              <div className="w-px h-4 bg-white/10" />
              <span className="text-xs text-white/30">{fileName}</span>
              <span className="text-xs text-white/20">{fileSize}</span>
            </>
          )}
        </div>
        <button
          onClick={() => { setImage(null); setGenerated(false); setOutputUrl(""); setFileName(""); setFileSize(""); }}
          className="text-xs px-3 py-1.5 rounded-md border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 transition-all"
        >
          New photo
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left panel */}
        <div className="w-64 flex-shrink-0 border-r border-white/[0.06] bg-[#0f0f0f] flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-white/[0.06]">
            <span className="text-[10px] uppercase tracking-widest text-white/30">Source photo</span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">

            {/* Upload */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className="border border-dashed border-white/10 rounded-lg p-5 text-center cursor-pointer hover:border-white/20 hover:bg-white/[0.02] transition-all"
            >
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
              <div className="w-8 h-8 rounded-md bg-white/[0.04] flex items-center justify-center mx-auto mb-2">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1v8M3 5l4-4 4 4" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M1 10v1a2 2 0 002 2h8a2 2 0 002-2v-1" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
              <p className="text-xs text-white/50 font-medium">{image ? "Replace photo" : "Upload photo"}</p>
              <p className="text-[10px] text-white/20 mt-1">Any size · JPG, PNG, WEBP</p>
            </div>

            {/* Adjustments */}
            {image && (
              <div>
                <p className="text-[10px] uppercase tracking-widest text-white/30 mb-3">Adjustments</p>
                <div className="space-y-4">
                  {[
                    { label: "Brightness", val: brightness, set: setBrightness, min: -80, max: 80 },
                    { label: "Contrast", val: contrast, set: setContrast, min: -80, max: 80 },
                    { label: "Saturation", val: saturation, set: setSaturation, min: -80, max: 80 },
                    { label: "Sharpness", val: sharpness, set: setSharpness, min: 0, max: 5 },
                  ].map(({ label, val, set, min, max }) => (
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

        {/* Center canvas */}
        <div ref={containerRef} className="flex-1 bg-[#1a1a1a] flex flex-col items-center justify-center relative overflow-hidden">

          {!image ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className="flex flex-col items-center gap-3 cursor-pointer group"
            >
              <div className="w-16 h-16 rounded-xl border-2 border-dashed border-white/10 group-hover:border-white/20 flex items-center justify-center transition-all">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 4v12M6 8l6-4 6 4" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M4 17v1a3 3 0 003 3h10a3 3 0 003-3v-1" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
              <p className="text-sm text-white/30 group-hover:text-white/50 transition-colors">Drop a photo or click to upload</p>
            </div>
          ) : (
            <>
              <div className="flex-1 w-full flex items-center justify-center overflow-auto p-8">
                <canvas
                  ref={canvasRef}
                  onMouseDown={handleMouseDown}
                  onMouseMove={(e) => {
                    handleMouseMove(e);
                    if (canvasRef.current) canvasRef.current.style.cursor = dragRef.current ? canvasRef.current.style.cursor : getCursorStyle(e);
                  }}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  style={{ maxWidth: "100%", maxHeight: "100%", borderRadius: "4px", boxShadow: "0 0 0 1px rgba(255,255,255,0.06)" }}
                />
              </div>

              {/* Bottom bar */}
              <div className="w-full px-4 py-2.5 border-t border-white/[0.06] bg-[#141414] flex items-center justify-between gap-4 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-white/30">Zoom</span>
                  <input
                    type="range" min={50} max={200} value={zoom} step={1}
                    onChange={(e) => handleZoom(Number(e.target.value))}
                    className="w-24 accent-[#d4b483]"
                    style={{ height: "3px" }}
                  />
                  <span className="text-[11px] text-white/50 min-w-[36px]">{zoom}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={resetCrop} className="text-[11px] px-3 py-1.5 rounded-md border border-white/10 text-white/40 hover:text-white/60 hover:border-white/20 transition-all">Reset crop</button>
                </div>
                <span className="text-[11px] text-white/20 hidden md:block">Drag corners to resize · Drag inside to move</span>
              </div>
            </>
          )}
        </div>

        {/* Right panel */}
        <div className="w-52 flex-shrink-0 border-l border-white/[0.06] bg-[#0f0f0f] flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-white/[0.06]">
            <span className="text-[10px] uppercase tracking-widest text-white/30">Output preview</span>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <p className="text-[10px] text-white/25 text-center mb-2">A6 · 105 × 148 mm · 300 DPI</p>

            {/* A6 mock */}
            <div className="bg-white rounded-md p-1.5 mb-4">
              <div className="grid grid-cols-3 gap-[3px]">
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="aspect-[35/45] rounded-[2px] overflow-hidden bg-[#e8e4de] relative">
                    {generated && outputUrl ? (
                      // show actual cropped preview
                      <img src={outputUrl} alt="" className="w-full h-full object-cover" style={{ objectPosition: `${(i % 3) * -100}% ${(Math.floor(i / 3)) * -100}%` }} />
                    ) : (
                      <div className="w-full h-full flex items-end justify-center bg-gradient-to-b from-[#d0cbc3] to-[#b8b3aa]">
                        <div className="w-3/4 h-2/3 rounded-t-full bg-[#c4bfb8]" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Meta */}
            <div className="space-y-2 mb-4">
              {[
                ["Photos", "9 × passport"],
                ["Paper", "A6"],
                ["Resolution", "1240 × 1748"],
                ["Format", "PNG"],
                ["DPI", "300"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between items-center">
                  <span className="text-[11px] text-white/25">{k}</span>
                  <span className="text-[11px] text-white/50 font-medium">{v}</span>
                </div>
              ))}
            </div>

            <div className="rounded-md bg-white/[0.03] border border-white/[0.05] p-2.5">
              <p className="text-[10px] text-white/25 leading-relaxed">Each photo 413 × 531 px. 3mm margins. Ready for lab print.</p>
            </div>
          </div>

          {/* Footer buttons */}
          <div className="p-3 border-t border-white/[0.06] space-y-2">
            {!generated ? (
              <button
                onClick={generate}
                disabled={!image || generating}
                className="w-full py-2.5 text-sm font-medium rounded-md bg-[#d4b483] text-[#0a0a0a] hover:bg-[#e0c494] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {generating ? "Generating..." : "Generate & download"}
              </button>
            ) : (
              <>
                <button onClick={download} className="w-full py-2.5 text-sm font-medium rounded-md bg-[#d4b483] text-[#0a0a0a] hover:bg-[#e0c494] transition-colors">
                  Download PNG
                </button>
                <button onClick={() => { setGenerated(false); setOutputUrl(""); }} className="w-full py-2 text-xs rounded-md border border-white/10 text-white/40 hover:text-white/60 hover:border-white/20 transition-all">
                  Re-crop
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}