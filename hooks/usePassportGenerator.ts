import { useState, useCallback } from "react";
import { CropBox } from "./useCropBox";
import { PassportLayout } from "@/lib/passportLayout";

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
    adj: Adjustments,
    layout: PassportLayout,
  ) => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 50));

    const canvas = document.createElement("canvas");
    canvas.width = layout.paper.widthPx;
    canvas.height = layout.paper.heightPx;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const s = displayScale * (zoom / 100);
    const srcX = cropBox.x / s, srcY = cropBox.y / s;
    const srcW = cropBox.w / s, srcH = cropBox.h / s;

    ctx.filter = `brightness(${1 + adj.brightness / 100}) contrast(${1 + adj.contrast / 100}) saturate(${1 + adj.saturation / 100})`;
    let col = 0, row = 0;
    for (let i = 0; i < layout.grid.count; i++) {
      ctx.drawImage(
        image,
        srcX,
        srcY,
        srcW,
        srcH,
        layout.margin.px + col * (layout.photo.widthPx + layout.margin.px),
        layout.margin.px + row * (layout.photo.heightPx + layout.margin.px),
        layout.photo.widthPx,
        layout.photo.heightPx
      );
      col++;
      if (col >= layout.grid.columns) { col = 0; row++; }
    }
    ctx.filter = "none";

    setOutputUrl(canvas.toDataURL("image/png"));
    setGenerating(false);
    setGenerated(true);
  }, []);

  const download = useCallback((url: string, sheetSize: string, copyCount: number) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = `passport_${sheetSize}_${copyCount}-copies_${Date.now()}.png`;
    a.click();
  }, []);

  const reset = useCallback(() => { setGenerated(false); setOutputUrl(""); }, []);

  return { generating, generated, outputUrl, generate, download, reset };
}
