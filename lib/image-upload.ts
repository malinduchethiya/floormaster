'use client';

const MAX_FIRESTORE_DATA_URL_LENGTH = 85000;

/**
 * Reads an uploaded image File, resizes it on an offscreen canvas, and encodes
 * it as a compact JPEG Data URL (data:image/jpeg;base64,...) suitable for
 * storing directly inside Firestore documents within the 1MB document limit.
 */
export async function fileToFirestoreDataUrl(
  file: File,
  maxDimension = 1100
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

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Invalid or corrupted image file.'));
    image.src = rawDataUrl;
  });

  let currentMaxDim = maxDimension;
  let quality = 0.74;

  for (let attempt = 0; attempt < 5; attempt++) {
    const scale = Math.min(
      1,
      currentMaxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
    );
    const width = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 600) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas context is unavailable.');
    }

    // Fill white background for transparent PNGs before encoding JPEG
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const compressed = canvas.toDataURL('image/jpeg', quality);
    if (compressed.length <= MAX_FIRESTORE_DATA_URL_LENGTH) {
      return compressed;
    }

    currentMaxDim = Math.round(currentMaxDim * 0.78);
    quality = Math.max(0.45, quality - 0.1);
  }

  throw new Error(
    'Image is too large to store in a Firestore document. Please choose a smaller image.'
  );
}
