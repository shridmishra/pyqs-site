import { PyqFileAttachment } from "@/types";

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error(`Failed to read file ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to decode image"));
    img.src = src;
  });
}

/**
 * Downscales large photos (e.g. > 2000px) cleanly so multimodal Gemini calls & IndexedDB stay fast.
 */
export async function fileToPyqAttachment(file: File): Promise<PyqFileAttachment> {
  const dataUrl = await readFileAsDataUrl(file);
  const id = `file_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  if (file.type.startsWith("image/")) {
    try {
      const img = await loadImage(dataUrl);
      const maxDim = 2000;
      let targetW = img.naturalWidth;
      let targetH = img.naturalHeight;

      if (targetW > maxDim || targetH > maxDim) {
        const scale = maxDim / Math.max(targetW, targetH);
        targetW = Math.round(targetW * scale);
        targetH = Math.round(targetH * scale);
      }

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const compressedUrl = canvas.toDataURL("image/jpeg", 0.88);
        const base64Data = compressedUrl.split(",")[1] || "";
        return {
          id,
          name: file.name,
          mimeType: "image/jpeg",
          size: file.size,
          base64Data,
          previewUrl: compressedUrl,
        };
      }
    } catch {
      // fallback to raw image dataUrl
    }
    return {
      id,
      name: file.name,
      mimeType: file.type || "image/png",
      size: file.size,
      base64Data: dataUrl.split(",")[1] || "",
      previewUrl: dataUrl,
    };
  }

  return {
    id,
    name: file.name,
    mimeType: file.type || "application/pdf",
    size: file.size,
    base64Data: dataUrl.split(",")[1] || "",
  };
}

/**
 * Converts any pasted or dropped image File directly into a compact WebP/JPEG data URL
 * suitable for storing on a question card in IndexedDB.
 */
export async function imageFileToCompactDataUrl(file: File): Promise<string> {
  const dataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(dataUrl);
  const maxDim = 1400;
  let w = img.naturalWidth;
  let h = img.naturalHeight;
  if (w > maxDim || h > maxDim) {
    const scale = maxDim / Math.max(w, h);
    w = Math.round(w * scale);
    h = Math.round(h * scale);
  }
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/webp", 0.86);
}

/**
 * Crops a normalized [ymin, xmin, ymax, xmax] (0-1000) bounding box from a source image data URL.
 */
export async function cropImageRegion(
  sourceDataUrl: string,
  box: [number, number, number, number]
): Promise<string | null> {
  try {
    const [rawYMin, rawXMin, rawYMax, rawXMax] = box;
    const ymin = Math.max(0, Math.min(990, rawYMin));
    const xmin = Math.max(0, Math.min(990, rawXMin));
    const ymax = Math.max(ymin + 15, Math.min(1000, rawYMax));
    const xmax = Math.max(xmin + 15, Math.min(1000, rawXMax));

    // Add gentle 1.5% padding so borders/labels aren't clipped
    const pad = 15;
    const pymin = Math.max(0, ymin - pad);
    const pxmin = Math.max(0, xmin - pad);
    const pymax = Math.min(1000, ymax + pad);
    const pxmax = Math.min(1000, xmax + pad);

    const img = await loadImage(sourceDataUrl);
    const sx = Math.round((pxmin / 1000) * img.naturalWidth);
    const sy = Math.round((pymin / 1000) * img.naturalHeight);
    const sw = Math.max(24, Math.round(((pxmax - pxmin) / 1000) * img.naturalWidth));
    const sh = Math.max(24, Math.round(((pymax - pymin) / 1000) * img.naturalHeight));

    const canvas = document.createElement("canvas");
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    return canvas.toDataURL("image/webp", 0.88);
  } catch (err) {
    console.warn("Image region crop failed:", err);
    return null;
  }
}
