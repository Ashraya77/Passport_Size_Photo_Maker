import { useState, useCallback } from "react";
import { CropBox } from "./useCropBox";

const DPI = 300, MM2PX = DPI / 25.4;
const A6_W = Math.round(105 * MM2PX);
const A6_H = Math.round(148 * MM2PX);
const PP_W = Math.round(30 * MM2PX);
const PP_H = Math.round(38 * MM2PX);
const MARGIN = Math.round(3 * MM2PX);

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
    canvas.width = A6_W;
    canvas.height = A6_H;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, A6_W, A6_H);

    const s = displayScale * (zoom / 100);
    const srcX = cropBox.x / s, srcY = cropBox.y / s;
    const srcW = cropBox.w / s, srcH = cropBox.h / s;

    ctx.filter = `brightness(${1 + adj.brightness / 100}) contrast(${1 + adj.contrast / 100}) saturate(${1 + adj.saturation / 100})`;
    let col = 0, row = 0;
    for (let i = 0; i < 9; i++) {
      ctx.drawImage(image, srcX, srcY, srcW, srcH, MARGIN + col * (PP_W + MARGIN), MARGIN + row * (PP_H + MARGIN), PP_W, PP_H);
      col++;
      if (col >= 3) { col = 0; row++; }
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