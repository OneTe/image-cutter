import test from 'node:test';
import assert from 'node:assert/strict';
import { createEvenCuts, moveCut, cutsToCropRects } from '../utils/cutGeometry.ts';
import {
  createSavedCropConfig,
  applySavedCropConfig,
} from '../utils/cropConfig.ts';
import { getContainDrawRect } from '../utils/outputGeometry.ts';
import { removeEdgeConnectedWhitePixels } from '../utils/backgroundRemoval.ts';
import { getGroupedFramePath } from '../utils/groupedExport.ts';
import { getGifCompressionAttempts, getGroupedGifPath, prepareGifFramePixels } from '../utils/gifExport.ts';

test('createEvenCuts includes both edges and evenly spaced internal cuts', () => {
  assert.deepEqual(createEvenCuts(100, 4), [0, 25, 50, 75, 100]);
  assert.deepEqual(createEvenCuts(101, 2), [0, 51, 101]);
});

test('moveCut clamps an internal cut between neighboring cuts', () => {
  const cuts = [0, 25, 50, 100];
  assert.deepEqual(moveCut(cuts, 1, 40), [0, 40, 50, 100]);
  assert.deepEqual(moveCut(cuts, 1, 99), [0, 49, 50, 100]);
  assert.deepEqual(moveCut(cuts, 2, 1), [0, 25, 26, 100]);
});

test('moveCut leaves edge cuts unchanged', () => {
  assert.deepEqual(moveCut([0, 50, 100], 0, 20), [0, 50, 100]);
  assert.deepEqual(moveCut([0, 50, 100], 2, 80), [0, 50, 100]);
});

test('cutsToCropRects creates row-major rectangles from adjacent boundaries', () => {
  assert.deepEqual(
    cutsToCropRects([0, 20, 50], [0, 10, 30]),
    [
      { x: 0, y: 0, width: 20, height: 10, row: 0, col: 0 },
      { x: 20, y: 0, width: 30, height: 10, row: 0, col: 1 },
      { x: 0, y: 10, width: 20, height: 20, row: 1, col: 0 },
      { x: 20, y: 10, width: 30, height: 20, row: 1, col: 1 },
    ],
  );
});

test('saved crop config restores exact cuts when image size matches', () => {
  const saved = createSavedCropConfig(
    { width: 500, height: 500 },
    { rows: 2, cols: 2, format: 'png', trimX: 4, trimY: 6, fixedOutput: true, outputWidth: 240, outputHeight: 240, removeWhiteBackground: true, gifDelayMs: 120, gifMaxSizeKb: 500 },
    [0, 180, 500],
    [0, 210, 500],
  );

  assert.deepEqual(applySavedCropConfig(saved, { width: 500, height: 500 }), {
    config: { rows: 2, cols: 2, format: 'png', trimX: 4, trimY: 6, fixedOutput: true, outputWidth: 240, outputHeight: 240, removeWhiteBackground: true, gifDelayMs: 120, gifMaxSizeKb: 500 },
    columnCuts: [0, 180, 500],
    rowCuts: [0, 210, 500],
  });
});

test('saved crop config scales cuts proportionally when image size differs', () => {
  const saved = createSavedCropConfig(
    { width: 500, height: 400 },
    { rows: 2, cols: 2, format: 'png', trimX: 0, trimY: 0, fixedOutput: true, outputWidth: 240, outputHeight: 240, removeWhiteBackground: false, gifDelayMs: 120, gifMaxSizeKb: 500 },
    [0, 125, 500],
    [0, 100, 400],
  );

  assert.deepEqual(applySavedCropConfig(saved, { width: 1000, height: 800 }), {
    config: { rows: 2, cols: 2, format: 'png', trimX: 0, trimY: 0, fixedOutput: true, outputWidth: 240, outputHeight: 240, removeWhiteBackground: false, gifDelayMs: 120, gifMaxSizeKb: 500 },
    columnCuts: [0, 250, 1000],
    rowCuts: [0, 200, 800],
  });
});

test('contain draw rect centers wide content in a square output', () => {
  assert.deepEqual(getContainDrawRect(480, 240, 240, 240), {
    dx: 0,
    dy: 60,
    drawWidth: 240,
    drawHeight: 120,
  });
});

test('contain draw rect centers tall content in a square output', () => {
  assert.deepEqual(getContainDrawRect(120, 240, 240, 240), {
    dx: 60,
    dy: 0,
    drawWidth: 120,
    drawHeight: 240,
  });
});

test('background removal clears only edge-connected white pixels', () => {
  const width = 5;
  const height = 5;
  const data = new Uint8ClampedArray(width * height * 4);

  const setPixel = (x: number, y: number, color: [number, number, number, number]) => {
    const index = (y * width + x) * 4;
    data[index] = color[0];
    data[index + 1] = color[1];
    data[index + 2] = color[2];
    data[index + 3] = color[3];
  };

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      setPixel(x, y, [255, 255, 255, 255]);
    }
  }

  const gray: [number, number, number, number] = [160, 160, 160, 255];
  for (let x = 1; x <= 3; x += 1) {
    setPixel(x, 1, gray);
    setPixel(x, 3, gray);
  }
  setPixel(1, 2, gray);
  setPixel(3, 2, gray);
  setPixel(2, 2, [255, 255, 255, 255]);

  const result = removeEdgeConnectedWhitePixels({ data, width, height });
  const alphaAt = (x: number, y: number) => result.data[(y * width + x) * 4 + 3];

  assert.equal(alphaAt(0, 0), 0);
  assert.equal(alphaAt(4, 4), 0);
  assert.equal(alphaAt(1, 1), 255);
  assert.equal(alphaAt(2, 2), 255);
});

test('background removal treats near-white edge pixels as removable', () => {
  const data = new Uint8ClampedArray([
    248, 248, 248, 255,
    120, 120, 120, 255,
  ]);

  const result = removeEdgeConnectedWhitePixels({ data, width: 2, height: 1 }, 245);

  assert.equal(result.data[3], 0);
  assert.equal(result.data[7], 255);
});

test('background removal crosses transparent padding to clear connected white fringe', () => {
  const width = 3;
  const height = 3;
  const data = new Uint8ClampedArray(width * height * 4);
  const setPixel = (x: number, y: number, color: [number, number, number, number]) => {
    const index = (y * width + x) * 4;
    data[index] = color[0];
    data[index + 1] = color[1];
    data[index + 2] = color[2];
    data[index + 3] = color[3];
  };

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      setPixel(x, y, [0, 0, 0, 0]);
    }
  }

  setPixel(1, 1, [245, 245, 245, 180]);
  setPixel(2, 1, [150, 150, 150, 255]);

  const result = removeEdgeConnectedWhitePixels({ data, width, height }, 220);

  assert.equal(result.data[3], 0);
  assert.equal(result.data[(1 * width + 1) * 4 + 3], 0);
  assert.equal(result.data[(1 * width + 2) * 4 + 3], 255);
});

test('grouped frame path groups the same grid position across frames', () => {
  assert.equal(getGroupedFramePath(0, 0, 0, 'png'), 'expression_0_0/frame_001.png');
  assert.equal(getGroupedFramePath(2, 3, 4, 'jpg'), 'expression_2_3/frame_005.jpg');
});

test('grouped GIF path names one animation per grid position', () => {
  assert.equal(getGroupedGifPath(0, 0), 'expression_0_0.gif');
  assert.equal(getGroupedGifPath(2, 3), 'expression_2_3.gif');
});

test('GIF compression attempts preserve size first then reduce dimensions', () => {
  const attempts = getGifCompressionAttempts(240, 240);

  assert.deepEqual(attempts.slice(0, 4), [
    { width: 240, height: 240, colors: 256 },
    { width: 240, height: 240, colors: 128 },
    { width: 240, height: 240, colors: 64 },
    { width: 240, height: 240, colors: 32 },
  ]);
  assert.deepEqual(attempts[4], { width: 216, height: 216, colors: 256 });
});

test('GIF frame preparation removes semi-transparent edge whites before quantization', () => {
  const width = 3;
  const height = 3;
  const data = new Uint8ClampedArray(width * height * 4);
  const setPixel = (x: number, y: number, color: [number, number, number, number]) => {
    const index = (y * width + x) * 4;
    data[index] = color[0];
    data[index + 1] = color[1];
    data[index + 2] = color[2];
    data[index + 3] = color[3];
  };

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      setPixel(x, y, [0, 0, 0, 0]);
    }
  }

  setPixel(1, 1, [245, 245, 245, 180]);
  setPixel(2, 1, [160, 160, 160, 255]);

  const result = prepareGifFramePixels({ data, width, height });

  assert.equal(result.data[3], 0);
  assert.equal(result.data[(1 * width + 1) * 4 + 3], 0);
  assert.equal(result.data[(1 * width + 2) * 4 + 3], 255);
});

test('GIF frame preparation keeps semi-transparent non-white outline opaque', () => {
  const data = new Uint8ClampedArray([
    150, 150, 150, 180,
  ]);

  const result = prepareGifFramePixels({ data, width: 1, height: 1 });

  assert.equal(result.data[3], 255);
});

test('GIF frame preparation keeps enclosed semi-transparent white pixels opaque', () => {
  const width = 3;
  const height = 3;
  const data = new Uint8ClampedArray(width * height * 4);
  const setPixel = (x: number, y: number, color: [number, number, number, number]) => {
    const index = (y * width + x) * 4;
    data[index] = color[0];
    data[index + 1] = color[1];
    data[index + 2] = color[2];
    data[index + 3] = color[3];
  };

  const gray: [number, number, number, number] = [150, 150, 150, 255];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      setPixel(x, y, gray);
    }
  }
  setPixel(1, 1, [245, 245, 245, 180]);

  const result = prepareGifFramePixels({ data, width, height });

  assert.equal(result.data[(1 * width + 1) * 4 + 3], 255);
});

test('GIF frame preparation does not cross light gray outlines into enclosed white', () => {
  const width = 3;
  const height = 3;
  const data = new Uint8ClampedArray(width * height * 4);
  const setPixel = (x: number, y: number, color: [number, number, number, number]) => {
    const index = (y * width + x) * 4;
    data[index] = color[0];
    data[index + 1] = color[1];
    data[index + 2] = color[2];
    data[index + 3] = color[3];
  };

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      setPixel(x, y, [255, 255, 255, 255]);
    }
  }

  const lightGray: [number, number, number, number] = [230, 230, 230, 255];
  setPixel(0, 1, lightGray);
  setPixel(1, 0, lightGray);
  setPixel(1, 2, lightGray);
  setPixel(2, 1, lightGray);
  setPixel(1, 1, [255, 255, 255, 255]);

  const result = prepareGifFramePixels({ data, width, height });

  assert.equal(result.data[(1 * width + 1) * 4 + 3], 255);
});

test('GIF frame preparation removes near-white fringe touching exterior transparency', () => {
  const width = 4;
  const height = 3;
  const data = new Uint8ClampedArray(width * height * 4);
  const setPixel = (x: number, y: number, color: [number, number, number, number]) => {
    const index = (y * width + x) * 4;
    data[index] = color[0];
    data[index + 1] = color[1];
    data[index + 2] = color[2];
    data[index + 3] = color[3];
  };

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      setPixel(x, y, [0, 0, 0, 0]);
    }
  }
  setPixel(1, 1, [238, 238, 238, 255]);
  setPixel(2, 1, [150, 150, 150, 255]);

  const result = prepareGifFramePixels({ data, width, height });

  assert.equal(result.data[(1 * width + 1) * 4 + 3], 0);
  assert.equal(result.data[(1 * width + 2) * 4 + 3], 255);
});

test('GIF frame preparation preserves light gray fringe touching exterior transparency', () => {
  const width = 3;
  const height = 1;
  const data = new Uint8ClampedArray([
    0, 0, 0, 0,
    230, 230, 230, 255,
    255, 255, 255, 255,
  ]);

  const result = prepareGifFramePixels({ data, width, height });

  assert.equal(result.data[7], 255);
});
