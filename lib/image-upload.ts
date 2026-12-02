'use client';

const DEFAULT_MAX_FIRESTORE_DATA_URL_LENGTH = 680000;

/**
 * Reads an uploaded image File, resizes it on an offscreen canvas with high-quality
 * bicubic smoothing, and encodes it as a high-definition WebP/JPEG Data URL suitable
 * for storing inside its dedicated Firestore document within the 1MB document limit.
 */
export async function fileToFirestoreDataUrl(
  file: File,
  maxDimension = 1920,
  maxDataUrlLength = DEFAULT_MAX_FIRESTORE_DATA_URL_LENGTH
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selected file must be an image (JPG, PNG, WebP, etc.).');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  // If the original file is already a valid data URL under the target size, preserve it directly without re-encoding
  if (
    rawDataUrl.length <= maxDataUrlLength &&
    /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(rawDataUrl)
  ) {
    return rawDataUrl;
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Invalid or corrupted image file.'));
    image.src = rawDataUrl;
  });

  let currentMaxDim = maxDimension;
  let quality = 0.92;

  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = Math.min(
      1,
      currentMaxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
    );
    const width = Math.max(1, Math.round((img.naturalWidth || 1920) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 1080) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas context is unavailable.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Fill white background for transparent PNGs
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    // Prefer WebP for significantly sharper detail per byte; fall back to high-quality JPEG
    let compressed = canvas.toDataURL('image/webp', quality);
    if (!compressed.startsWith('data:image/webp')) {
      compressed = canvas.toDataURL('image/jpeg', quality);
    }

    if (compressed.length <= maxDataUrlLength) {
      return compressed;
    }

    currentMaxDim = Math.round(currentMaxDim * 0.88);
    quality = Math.max(0.75, quality - 0.04);
  }

  throw new Error(
    'Image is too large to store in a Firestore document. Please choose a smaller image.'
  );
}

