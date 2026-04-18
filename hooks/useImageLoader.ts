import { useState, useCallback } from "react";

export function useImageLoader() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState("");

  const loadFile = useCallback((file: File, onLoaded: (img: HTMLImageElement) => void) => {
    if (!file.type.startsWith("image/")) return;
    setFileName(file.name);
    setFileSize((file.size / (1024 * 1024)).toFixed(1) + " MB");
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { setImage(img); onLoaded(img); };
    img.src = url;
  }, []);

  const reset = useCallback(() => {
    setImage(null);
    setFileName("");
    setFileSize("");
  }, []);

  return { image, fileName, fileSize, loadFile, reset };
}