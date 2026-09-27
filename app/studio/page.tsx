"use client";

import { useState, useRef } from "react";
import { Topbar } from "@/components/ui/Topbar";
import { LeftPanel } from "@/components/ui/LeftPanel";
import { CenterCanvas } from "@/components/custom/CenterCanvas";
import { RightPanel } from "@/components/ui/RightPanel";
import { useImageLoader } from "@/hooks/useImageLoader";
import { useCropBox } from "@/hooks/useCropBox";
import { usePassportGenerator } from "@/hooks/usePassportGenerator";
import {
  CopyCount,
  createPassportSheetLayout,
  getValidCopyCounts,
  PASSPORT_PHOTO,
  SHEET_PRESETS,
  SheetSize,
} from "@/lib/passportLayout";

export default function StudioPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [displayScale, setDisplayScale] = useState(1);
  const [zoom, setZoom] = useState(100);

  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [saturation, setSaturation] = useState(0);
  const [sharpness, setSharpness] = useState(0);
  const [sheetSize, setSheetSize] = useState<SheetSize>("a6");
  const [copyCount, setCopyCount] = useState<CopyCount>(9);

  const {
    image,
    fileName,
    fileSize,
    loadFile,
    reset: resetImage,
  } = useImageLoader();
  const { cropBox, initCrop, onMouseDown, onMouseMove, onMouseUp, getCursor } =
    useCropBox();
  const {
    generating,
    generated,
    outputUrl,
    generate,
    download,
    reset: resetOutput,
  } = usePassportGenerator();

  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const validCopyCounts = getValidCopyCounts();
  const sheet = SHEET_PRESETS[sheetSize];
  const layout = createPassportSheetLayout(
    sheet.widthPx,
    sheet.heightPx,
    PASSPORT_PHOTO.widthPx,
    PASSPORT_PHOTO.heightPx,
    copyCount,
  );
  const handleFile = (file: File) => {
    setCurrentFile(file); // <-- add this line
    loadFile(file, (img) => {
      resetOutput();
      const container = containerRef.current;
      if (!container) return;
      const maxW = container.clientWidth - 80;
      const maxH = container.clientHeight - 80;
      const scale = Math.min(
        maxW / img.naturalWidth,
        maxH / img.naturalHeight,
        1,
      );
      setDisplayScale(scale);
      setZoom(100);
      initCrop(img, scale, 100);
    });
  };
  const handleNew = () => {
    resetImage();
    resetOutput();
  };

  const handleGenerate = () =>
    image &&
    generate(image, cropBox, displayScale, zoom, {
      brightness,
      contrast,
      saturation,
    }, layout);
  const handleSheetSizeChange = (nextSheetSize: SheetSize) => {
    const nextValidCounts = getValidCopyCounts();
    setSheetSize(nextSheetSize);
    setCopyCount((current) =>
      nextValidCounts.includes(current)
        ? current
        : nextValidCounts[nextValidCounts.length - 1]!,
    );
    resetOutput();
  };
  const handleCopyCountChange = (nextCopyCount: CopyCount) => {
    setCopyCount(nextCopyCount);
    resetOutput();
  };
  async function handleRemoveBg() {
    if (!currentFile) return;
    setIsRemovingBg(true);

    const formData = new FormData();
    formData.append("image", currentFile);

    const res = await fetch("/api/remove-bg", {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      const blob = await res.blob();
      const file = new File([blob], "removed-bg.png", { type: "image/png" });
      handleFile(file); // load it back in as if the user uploaded it
    }

    setIsRemovingBg(false);
  }
  return (
    <div
      className="flex flex-col h-screen bg-[#111] text-white"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      <Topbar fileName={fileName} fileSize={fileSize} onNew={handleNew} />
      <div className="flex flex-1 overflow-hidden">
        <LeftPanel
          hasImage={!!image}
          onFile={handleFile}
          brightness={brightness}
          setBrightness={setBrightness}
          contrast={contrast}
          setContrast={setContrast}
          saturation={saturation}
          setSaturation={setSaturation}
          sharpness={sharpness}
          setSharpness={setSharpness}
          onRemoveBg={handleRemoveBg}
          isRemovingBg={isRemovingBg}
        />
        <div ref={containerRef} className="flex-1 flex overflow-hidden">
          <CenterCanvas
            image={image}
            cropBox={cropBox}
            displayScale={displayScale}
            zoom={zoom}
            brightness={brightness}
            contrast={contrast}
            saturation={saturation}
            onFile={handleFile}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={onMouseUp}
            getCursor={getCursor}
            onZoomChange={(v) => {
              setZoom(v);
              if (image) {
                initCrop(image, displayScale, v);
              }
            }}
            onResetCrop={() => image && initCrop(image, displayScale, zoom)}
          />
        </div>
        <RightPanel
          generated={generated}
          generating={generating}
          outputUrl={outputUrl}
          hasImage={!!image}
          layout={layout}
          sheetSize={sheetSize}
          copyCount={copyCount}
          validCopyCounts={validCopyCounts}
          onSheetSizeChange={handleSheetSizeChange}
          onCopyCountChange={handleCopyCountChange}
          onGenerate={handleGenerate}
          onDownload={() => download(outputUrl, sheetSize, layout.grid.count)}
          onRecrop={resetOutput}
        />
      </div>
    </div>
  );
}
