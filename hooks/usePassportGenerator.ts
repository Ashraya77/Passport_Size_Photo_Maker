import { useState, useCallback } from "react";
import { CropBox } from "./useCropBox";
import { PASSPORT_LAYOUT } from "@/lib/passportLayout";

interface Adjustments { brightness: number; contrast: number; saturation: number; }

export function usePassportGenerator() {
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [outputUrl, setOutputUrl] = useState("");

  const generate = useCallback(async (
    image: HTMLImageElement,
    cropBox: CropBox,
    displayScale: number,
    zoom: number,
    adj: Adjustments
  ) => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 50));

    const canvas = document.createElement("canvas");
    canvas.width = PASSPORT_LAYOUT.paper.widthPx;
    canvas.height = PASSPORT_LAYOUT.paper.heightPx;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const s = displayScale * (zoom / 100);
    const srcX = cropBox.x / s, srcY = cropBox.y / s;
    const srcW = cropBox.w / s, srcH = cropBox.h / s;

    ctx.filter = `brightness(${1 + adj.brightness / 100}) contrast(${1 + adj.contrast / 100}) saturate(${1 + adj.saturation / 100})`;
    let col = 0, row = 0;
    for (let i = 0; i < PASSPORT_LAYOUT.grid.count; i++) {
      ctx.drawImage(
        image,
        srcX,
        srcY,
        srcW,
        srcH,
        PASSPORT_LAYOUT.margin.px + col * (PASSPORT_LAYOUT.photo.widthPx + PASSPORT_LAYOUT.margin.px),
        PASSPORT_LAYOUT.margin.px + row * (PASSPORT_LAYOUT.photo.heightPx + PASSPORT_LAYOUT.margin.px),
        PASSPORT_LAYOUT.photo.widthPx,
        PASSPORT_LAYOUT.photo.heightPx
      );
      col++;
      if (col >= PASSPORT_LAYOUT.grid.columns) { col = 0; row++; }
    }
    ctx.filter = "none";

    setOutputUrl(canvas.toDataURL("image/png"));
    setGenerating(false);
    setGenerated(true);
  }, []);

  const download = useCallback((url: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = `passport_a6_${Date.now()}.png`;
    a.click();
  }, []);

  const reset = useCallback(() => { setGenerated(false); setOutputUrl(""); }, []);

  return { generating, generated, outputUrl, generate, download, reset };
}
