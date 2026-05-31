# Draggable Grid Cuts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make each internal horizontal and vertical crop line draggable, and export slices using the dragged boundaries.

**Architecture:** Add a focused cut-geometry module for testable boundary math. Store row and column cut arrays in `App.tsx`, render handles from those arrays, and pass the same arrays into `sliceImage` so preview and export share one source of truth.

**Tech Stack:** React 19, TypeScript, Vite, Node built-in test runner with `--experimental-strip-types`.

---

## File Structure

- Create `utils/cutGeometry.ts`: pure helpers for cut arrays, moved cut clamping, and crop rectangle generation.
- Create `tests/cutGeometry.test.ts`: Node tests for cut geometry.
- Modify `types.ts`: add `CropRect` and optional cut-array fields to `SliceConfig`.
- Modify `utils/imageProcessing.ts`: use explicit crop rectangles when cut arrays are provided.
- Modify `App.tsx`: manage cut state, pointer dragging, and overlay rendering.
- Modify `package.json`: add a `test` script.

### Task 1: Cut Geometry

**Files:**
- Create: `utils/cutGeometry.ts`
- Create: `tests/cutGeometry.test.ts`
- Modify: `package.json`
- Modify: `types.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/cutGeometry.test.ts` with tests for evenly spaced cuts, clamped moved cuts, and crop rectangle generation:

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { createEvenCuts, moveCut, cutsToCropRects } from '../utils/cutGeometry.ts';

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
```

- [ ] **Step 2: Add test script and verify RED**

Add this script:

```json
"test": "node --experimental-strip-types --test tests/cutGeometry.test.ts"
```

Run: `npm test`

Expected: FAIL because `../utils/cutGeometry.ts` does not exist.

- [ ] **Step 3: Implement geometry helpers**

Create `utils/cutGeometry.ts`:

```ts
import { CropRect } from '../types';

export const MIN_CELL_SIZE = 1;

export const createEvenCuts = (size: number, segments: number): number[] => {
  const safeSize = Math.max(0, Math.round(size));
  const safeSegments = Math.max(1, Math.round(segments));
  return Array.from({ length: safeSegments + 1 }, (_, index) => {
    if (index === 0) return 0;
    if (index === safeSegments) return safeSize;
    return Math.round((safeSize * index) / safeSegments);
  });
};

export const moveCut = (
  cuts: number[],
  index: number,
  nextValue: number,
  minCellSize: number = MIN_CELL_SIZE,
): number[] => {
  if (index <= 0 || index >= cuts.length - 1) return cuts;

  const min = cuts[index - 1] + minCellSize;
  const max = cuts[index + 1] - minCellSize;
  const clamped = Math.min(max, Math.max(min, Math.round(nextValue)));
  const nextCuts = [...cuts];
  nextCuts[index] = clamped;
  return nextCuts;
};

export const cutsToCropRects = (columnCuts: number[], rowCuts: number[]): CropRect[] => {
  const rects: CropRect[] = [];

  for (let row = 0; row < rowCuts.length - 1; row += 1) {
    for (let col = 0; col < columnCuts.length - 1; col += 1) {
      rects.push({
        x: columnCuts[col],
        y: rowCuts[row],
        width: columnCuts[col + 1] - columnCuts[col],
        height: rowCuts[row + 1] - rowCuts[row],
        row,
        col,
      });
    }
  }

  return rects;
};
```

Add this type to `types.ts`:

```ts
export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
  row: number;
  col: number;
}
```

- [ ] **Step 4: Verify GREEN**

Run: `npm test`

Expected: PASS.

### Task 2: Export From Explicit Cuts

**Files:**
- Modify: `utils/imageProcessing.ts`
- Modify: `tests/cutGeometry.test.ts`

- [ ] **Step 1: Extend tests for trim-safe rectangles**

Add a helper test if needed for `cutsToCropRects` row-major behavior with uneven cells. The existing `cutsToCropRects` test already proves the source rectangles needed by export.

- [ ] **Step 2: Update `sliceImage` to use cut arrays**

Import `cutsToCropRects`. Change `sliceImage` to accept optional `columnCuts` and `rowCuts` after `trimY`. When both arrays are provided, use `cutsToCropRects(columnCuts, rowCuts)`. Otherwise use `createEvenCuts(img.width, cols)` and `createEvenCuts(img.height, rows)`.

Keep file names as `slice_${row}_${col}${ext}`.

- [ ] **Step 3: Verify**

Run: `npm test`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

### Task 3: Draggable Preview UI

**Files:**
- Modify: `App.tsx`

- [ ] **Step 1: Add cut state**

Add `columnCuts` and `rowCuts` state. Initialize or reset cuts from `imageSize`, `config.cols`, and `config.rows` using `createEvenCuts`.

- [ ] **Step 2: Pass explicit cuts into export**

Update the slice generation effect to call:

```ts
sliceImage(imageSrc, config.rows, config.cols, config.format, config.trimX, config.trimY, columnCuts, rowCuts)
```

Only generate when the cut arrays match the current row and column counts.

- [ ] **Step 3: Replace CSS grid overlay**

Render cells from `cutsToCropRects(columnCuts, rowCuts)`. Position each cell absolutely using percentages derived from original image size.

- [ ] **Step 4: Add draggable handles**

Render internal vertical and horizontal handles. On pointer down, track the active axis and cut index. On pointer move, convert the pointer coordinate from displayed image pixels to original image pixels and call `moveCut`.

- [ ] **Step 5: Verify**

Run: `npm test`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

Manual check in browser:

- Upload an image.
- Set rows and columns.
- Drag each visible internal line.
- Confirm generated slices refresh and ZIP export uses the dragged positions.
