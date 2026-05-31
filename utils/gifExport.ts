import { removeEdgeConnectedWhitePixels, type PixelBuffer } from './backgroundRemoval.ts';

export interface GifCompressionAttempt {
  width: number;
  height: number;
  colors: number;
}

export interface GifFrame {
  imageData: ImageData;
}

export const getGroupedGifPath = (row: number, col: number): string => (
  `expression_${row}_${col}.gif`
);

export const getGifCompressionAttempts = (
  width: number,
  height: number,
): GifCompressionAttempt[] => {
  const safeWidth = Math.max(1, Math.round(width));
  const safeHeight = Math.max(1, Math.round(height));
  const scales = [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1];
  const colors = [256, 128, 64, 32];

  return scales.flatMap((scale) => colors.map((colorCount) => ({
    width: Math.max(1, Math.round(safeWidth * scale)),
    height: Math.max(1, Math.round(safeHeight * scale)),
    colors: colorCount,
  })));
};

const resizeImageData = (
  imageData: ImageData,
  width: number,
  height: number,
): ImageData => {
  if (imageData.width === width && imageData.height === height) return imageData;

  const sourceCanvas = document.createElement('canvas');
  sourceCanvas.width = imageData.width;
  sourceCanvas.height = imageData.height;
  const sourceCtx = sourceCanvas.getContext('2d');
  if (!sourceCtx) throw new Error('Could not create source canvas context.');

  sourceCtx.putImageData(imageData, 0, 0);

  const targetCanvas = document.createElement('canvas');
  targetCanvas.width = width;
  targetCanvas.height = height;
  const targetCtx = targetCanvas.getContext('2d');
  if (!targetCtx) throw new Error('Could not create target canvas context.');

  targetCtx.imageSmoothingEnabled = true;
  targetCtx.imageSmoothingQuality = 'high';
  targetCtx.drawImage(sourceCanvas, 0, 0, width, height);

  return targetCtx.getImageData(0, 0, width, height);
};

const isNearWhite = (
  data: Uint8ClampedArray,
  pixelIndex: number,
  threshold: number,
) => data[pixelIndex + 3] > 0 &&
  data[pixelIndex] >= threshold &&
  data[pixelIndex + 1] >= threshold &&
  data[pixelIndex + 2] >= threshold;

const getExteriorTransparentMask = (
  data: Uint8ClampedArray,
  width: number,
  height: number,
): Uint8Array => {
  const exterior = new Uint8Array(width * height);
  const queue: number[] = [];

  const enqueue = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;

    const index = y * width + x;
    if (exterior[index]) return;
    if (data[index * 4 + 3] !== 0) return;

    exterior[index] = 1;
    queue.push(index);
  };

  for (let x = 0; x < width; x += 1) {
    enqueue(x, 0);
    enqueue(x, height - 1);
  }

  for (let y = 0; y < height; y += 1) {
    enqueue(0, y);
    enqueue(width - 1, y);
  }

  for (let cursor = 0; cursor < queue.length; cursor += 1) {
    const index = queue[cursor];
    const x = index % width;
    const y = Math.floor(index / width);

    enqueue(x + 1, y);
    enqueue(x - 1, y);
    enqueue(x, y + 1);
    enqueue(x, y - 1);
  }

  return exterior;
};

const hasExteriorNeighbor = (
  exterior: Uint8Array,
  width: number,
  height: number,
  x: number,
  y: number,
) => (
  (x > 0 && exterior[y * width + x - 1] === 1) ||
  (x < width - 1 && exterior[y * width + x + 1] === 1) ||
  (y > 0 && exterior[(y - 1) * width + x] === 1) ||
  (y < height - 1 && exterior[(y + 1) * width + x] === 1)
);

const removeExteriorWhiteFringe = (
  image: PixelBuffer,
  threshold: number,
  passes: number = 2,
): PixelBuffer => {
  const data = new Uint8ClampedArray(image.data);
  const exterior = getExteriorTransparentMask(data, image.width, image.height);

  for (let pass = 0; pass < passes; pass += 1) {
    const toClear: number[] = [];

    for (let y = 0; y < image.height; y += 1) {
      for (let x = 0; x < image.width; x += 1) {
        const index = y * image.width + x;
        const pixelIndex = index * 4;

        if (
          isNearWhite(data, pixelIndex, threshold) &&
          hasExteriorNeighbor(exterior, image.width, image.height, x, y)
        ) {
          toClear.push(index);
        }
      }
    }

    if (toClear.length === 0) break;

    toClear.forEach((index) => {
      data[index * 4] = 0;
      data[index * 4 + 1] = 0;
      data[index * 4 + 2] = 0;
      data[index * 4 + 3] = 0;
      exterior[index] = 1;
    });
  }

  return { data, width: image.width, height: image.height };
};

export const prepareGifFramePixels = (
  image: PixelBuffer,
  whiteThreshold: number = 245,
  alphaThreshold: number = 24,
): PixelBuffer => {
  const cleaned = removeEdgeConnectedWhitePixels(image, whiteThreshold);
  const defringed = removeExteriorWhiteFringe(cleaned, 235);
  const data = new Uint8ClampedArray(defringed.data);

  for (let index = 0; index < data.length; index += 4) {
    if (data[index + 3] <= alphaThreshold) {
      data[index] = 0;
      data[index + 1] = 0;
      data[index + 2] = 0;
      data[index + 3] = 0;
    } else {
      data[index + 3] = 255;
    }
  }

  return { data, width: defringed.width, height: defringed.height };
};

const getTransparentIndex = (palette: number[][]): number | null => {
  const index = palette.findIndex((color) => (color[3] ?? 255) <= 127);
  return index >= 0 ? index : null;
};

type GifEncModule = {
  GIFEncoder: () => {
    writeFrame: (index: Uint8Array, width: number, height: number, opts: Record<string, unknown>) => void;
    finish: () => void;
    bytes: () => Uint8Array;
  };
  quantize: (data: Uint8ClampedArray, colors: number, options?: Record<string, unknown>) => number[][];
  applyPalette: (data: Uint8ClampedArray, palette: number[][], format?: string) => Uint8Array;
};

export const encodeGifFrames = async (
  frames: GifFrame[],
  attempt: GifCompressionAttempt,
  delayMs: number,
): Promise<Blob> => {
  const { GIFEncoder, applyPalette, quantize } = await import('gifenc') as GifEncModule;
  const gif = GIFEncoder();
  const safeDelay = Math.max(20, Math.round(delayMs));

  frames.forEach((frame) => {
    const imageData = resizeImageData(frame.imageData, attempt.width, attempt.height);
    const prepared = prepareGifFramePixels({
      data: imageData.data,
      width: imageData.width,
      height: imageData.height,
    });
    const palette = quantize(prepared.data, attempt.colors, {
      format: 'rgba4444',
      oneBitAlpha: 127,
    });
    const index = applyPalette(prepared.data, palette, 'rgba4444');
    const transparentIndex = getTransparentIndex(palette);

    gif.writeFrame(index, attempt.width, attempt.height, {
      palette,
      delay: safeDelay,
      repeat: 0,
      transparent: transparentIndex !== null,
      transparentIndex: transparentIndex ?? 0,
    });
  });

  gif.finish();

  return new Blob([gif.bytes()], { type: 'image/gif' });
};

export const encodeGifWithinSize = async (
  frames: GifFrame[],
  width: number,
  height: number,
  delayMs: number,
  maxSizeKb: number,
): Promise<Blob> => {
  const maxBytes = Math.max(1, Math.round(maxSizeKb)) * 1024;
  const attempts = getGifCompressionAttempts(width, height);
  let smallestBlob: Blob | null = null;

  for (const attempt of attempts) {
    const blob = await encodeGifFrames(frames, attempt, delayMs);
    if (!smallestBlob || blob.size < smallestBlob.size) {
      smallestBlob = blob;
    }
    if (blob.size <= maxBytes) {
      return blob;
    }
  }

  if (!smallestBlob) {
    throw new Error('Could not encode GIF.');
  }

  return smallestBlob;
};
