import { useState, useRef, useCallback } from "react";
import { PASSPORT_RATIO } from "@/lib/passportLayout";

export interface CropBox { x: number; y: number; w: number; h: number; }
type DragMode = "move" | "tl" | "tr" | "bl" | "br" | null;

export function useCropBox() {
  const [cropBox, setCropBox] = useState<CropBox>({ x: 0, y: 0, w: 0, h: 0 });
  const dragRef = useRef<{
    mode: DragMode;
    startX: number;
    startY: number;
    origBox: CropBox;
    maxW: number;   // ← stored at mousedown time
    maxH: number;
  } | null>(null);

  const initCrop = useCallback((img: HTMLImageElement, scale: number, zoom: number) => {
    const s = scale * (zoom / 100);
    const dw = img.naturalWidth * s;
    const dh = img.naturalHeight * s;
    const cropH = dh * 0.75;
    const cropW = cropH * PASSPORT_RATIO;
    setCropBox({ x: (dw - cropW) / 2, y: (dh - cropH) / 2, w: cropW, h: cropH });
  }, []);

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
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

  // Now takes image so we can snapshot maxW/maxH into the ref
  const onMouseDown = (
    e: React.MouseEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement,
    image: HTMLImageElement,
    displayScale: number,
    zoom: number
  ) => {
    const { x, y } = getCanvasCoords(e, canvas);
    const mode = getHitArea(x, y, cropBox);
    if (!mode) return;
    const s = displayScale * (zoom / 100);
    dragRef.current = {
      mode,
      startX: x,
      startY: y,
      origBox: { ...cropBox },
      maxW: image.naturalWidth * s,
      maxH: image.naturalHeight * s,
    };
  };

  // No longer needs image, displayScale, zoom — all baked into dragRef
  const onMouseMove = (
    e: React.MouseEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement
  ) => {
    if (!dragRef.current) return;
    const { x, y } = getCanvasCoords(e, canvas);
    const { mode, startX, startY, origBox, maxW, maxH } = dragRef.current;
    const dx = x - startX, dy = y - startY;

    setCropBox(() => {
      let { x: bx, y: by, w: bw, h: bh } = origBox;
      const minSize = 60;
      if (mode === "move") {
        bx = Math.max(0, Math.min(maxW - bw, origBox.x + dx));
        by = Math.max(0, Math.min(maxH - bh, origBox.y + dy));
      } else {
        if (mode === "br") { bw = Math.max(minSize, origBox.w + dx); bh = bw / PASSPORT_RATIO; }
        else if (mode === "tr") { bw = Math.max(minSize, origBox.w + dx); bh = bw / PASSPORT_RATIO; by = origBox.y + origBox.h - bh; }
        else if (mode === "bl") { bw = Math.max(minSize, origBox.w - dx); bh = bw / PASSPORT_RATIO; bx = origBox.x + origBox.w - bw; }
        else if (mode === "tl") { bw = Math.max(minSize, origBox.w - dx); bh = bw / PASSPORT_RATIO; bx = origBox.x + origBox.w - bw; by = origBox.y + origBox.h - bh; }
        bx = Math.max(0, Math.min(maxW - bw, bx));
        by = Math.max(0, Math.min(maxH - bh, by));
        bw = Math.min(bw, maxW - bx);
        bh = bw / PASSPORT_RATIO;
      }
      return { x: bx, y: by, w: bw, h: bh };
    });
  };

  const onMouseUp = () => { dragRef.current = null; };

  const getCursor = (e: React.MouseEvent<HTMLCanvasElement>, canvas: HTMLCanvasElement): string => {
    const { x, y } = getCanvasCoords(e, canvas);
    const mode = getHitArea(x, y, cropBox);
    if (mode === "move") return "move";
    if (mode === "tl" || mode === "br") return "nwse-resize";
    if (mode === "tr" || mode === "bl") return "nesw-resize";
    return "crosshair";
  };

  return { cropBox, initCrop, onMouseDown, onMouseMove, onMouseUp, getCursor };
}
