/**
 * Browser-only image compression helper. Resizes + re-encodes an image file
 * as JPEG, iterating on quality/dimensions until it's under `maxBytes`.
 * No external dependencies - just canvas + the native Image element.
 *
 * Must only be called from Client Components (uses `document`/`Image`).
 */

const MAX_DIMENSION_STEPS = [1920, 1600, 1280, 1024, 800];
const QUALITY_STEPS = [0.82, 0.7, 0.6, 0.5, 0.4];

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality);
  });
}

export type CompressImageResult = {
  blob: Blob;
  width: number;
  height: number;
};

/**
 * Compresses `file` to a JPEG blob no larger than `maxBytes` (default 2MB),
 * downscaling and lowering quality progressively as needed. Always returns
 * *something* - the smallest attempt - even if the target can't be hit.
 */
export async function compressImage(
  file: File,
  maxBytes = 2 * 1024 * 1024,
): Promise<CompressImageResult> {
  const img = await loadImage(file);
  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;

  let best: CompressImageResult | null = null;

  for (const maxDimension of MAX_DIMENSION_STEPS) {
    const scale = Math.min(1, maxDimension / Math.max(naturalWidth, naturalHeight));
    const width = Math.max(1, Math.round(naturalWidth * scale));
    const height = Math.max(1, Math.round(naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    ctx.drawImage(img, 0, 0, width, height);

    for (const quality of QUALITY_STEPS) {
      const blob = await canvasToBlob(canvas, quality);
      if (!blob) continue;

      if (!best || blob.size < best.blob.size) {
        best = { blob, width, height };
      }

      if (blob.size <= maxBytes) {
        URL.revokeObjectURL(img.src);
        return { blob, width, height };
      }
    }
    // Didn't hit the target at this dimension even at lowest quality -
    // fall through and try a smaller dimension.
  }

  URL.revokeObjectURL(img.src);
  if (!best) throw new Error("Failed to compress image");
  return best;
}
