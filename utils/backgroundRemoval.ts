export interface PixelBuffer {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

const DEFAULT_WHITE_THRESHOLD = 245;

const isNearWhite = (
  data: Uint8ClampedArray,
  pixelIndex: number,
  threshold: number,
): boolean => (
  data[pixelIndex + 3] > 0 &&
  data[pixelIndex] >= threshold &&
  data[pixelIndex + 1] >= threshold &&
  data[pixelIndex + 2] >= threshold
);

const isTransparent = (
  data: Uint8ClampedArray,
  pixelIndex: number,
): boolean => data[pixelIndex + 3] === 0;

export const removeEdgeConnectedWhitePixels = (
  image: PixelBuffer,
  threshold: number = DEFAULT_WHITE_THRESHOLD,
): PixelBuffer => {
  const { width, height } = image;
  const data = new Uint8ClampedArray(image.data);
  const visited = new Uint8Array(width * height);
  const queue: number[] = [];

  const enqueue = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;

    const index = y * width + x;
    if (visited[index]) return;

    const pixelIndex = index * 4;
    if (!isTransparent(data, pixelIndex) && !isNearWhite(data, pixelIndex, threshold)) return;

    visited[index] = 1;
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
    const pixelIndex = index * 4;
    if (isNearWhite(data, pixelIndex, threshold)) {
      data[pixelIndex + 3] = 0;
    }

    enqueue(x + 1, y);
    enqueue(x - 1, y);
    enqueue(x, y + 1);
    enqueue(x, y - 1);
  }

  return { data, width, height };
};
