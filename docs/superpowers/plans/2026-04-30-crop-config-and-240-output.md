# Crop Config and 240 Output Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add reusable crop configuration and default fixed 240 x 240 expression output.

**Architecture:** Put saved-config math and fixed-output draw geometry in pure utility modules so they can be tested with Node. `App.tsx` owns the saved config state and UI controls, while `sliceImage` owns canvas output sizing.

**Tech Stack:** React 19, TypeScript, Vite, Node built-in test runner with `--experimental-strip-types`.

---

## File Structure

- Create `utils/cropConfig.ts`: serialize current crop settings and map saved pixel cuts onto the active image.
- Create `utils/outputGeometry.ts`: calculate contain-fit draw rectangles for fixed output canvases.
- Modify `tests/cutGeometry.test.ts`: add unit tests for saved config and fixed-output geometry.
- Modify `types.ts`: add fixed-output fields and saved crop config types.
- Modify `utils/imageProcessing.ts`: draw slices into fixed-size canvases when enabled.
- Modify `App.tsx`: add save/apply controls and output-size controls.
- Modify `constants.ts`: add English and Chinese labels.

### Task 1: Saved Crop Config Helpers

**Files:**
- Create: `utils/cropConfig.ts`
- Modify: `tests/cutGeometry.test.ts`
- Modify: `types.ts`

- [ ] **Step 1: Write failing tests**

Append these tests to `tests/cutGeometry.test.ts`:

```ts
import {
  createSavedCropConfig,
  applySavedCropConfig,
} from '../utils/cropConfig.ts';

test('saved crop config restores exact cuts when image size matches', () => {
  const saved = createSavedCropConfig(
    { width: 500, height: 500 },
    { rows: 2, cols: 2, format: 'png', trimX: 4, trimY: 6, fixedOutput: true, outputWidth: 240, outputHeight: 240 },
    [0, 180, 500],
    [0, 210, 500],
  );

  assert.deepEqual(applySavedCropConfig(saved, { width: 500, height: 500 }), {
    config: { rows: 2, cols: 2, format: 'png', trimX: 4, trimY: 6, fixedOutput: true, outputWidth: 240, outputHeight: 240 },
    columnCuts: [0, 180, 500],
    rowCuts: [0, 210, 500],
  });
});

test('saved crop config scales cuts proportionally when image size differs', () => {
  const saved = createSavedCropConfig(
    { width: 500, height: 400 },
    { rows: 2, cols: 2, format: 'png', trimX: 0, trimY: 0, fixedOutput: true, outputWidth: 240, outputHeight: 240 },
    [0, 125, 500],
    [0, 100, 400],
  );

  assert.deepEqual(applySavedCropConfig(saved, { width: 1000, height: 800 }), {
    config: { rows: 2, cols: 2, format: 'png', trimX: 0, trimY: 0, fixedOutput: true, outputWidth: 240, outputHeight: 240 },
    columnCuts: [0, 250, 1000],
    rowCuts: [0, 200, 800],
  });
});
```

- [ ] **Step 2: Run tests to verify RED**

Run: `npm test`

Expected: FAIL because `utils/cropConfig.ts` does not exist and the new type fields are missing.

- [ ] **Step 3: Add types and helper implementation**

Add these fields to `SliceConfig` in `types.ts`:

```ts
fixedOutput: boolean;
outputWidth: number;
outputHeight: number;
```

Add these interfaces to `types.ts`:

```ts
export interface ImageSize {
  width: number;
  height: number;
}

export interface SavedCropConfig {
  sourceWidth: number;
  sourceHeight: number;
  config: SliceConfig;
  columnCuts: number[];
  rowCuts: number[];
}
```

Create `utils/cropConfig.ts`:

```ts
import type { ImageSize, SavedCropConfig, SliceConfig } from '../types';

const scaleCuts = (cuts: number[], fromSize: number, toSize: number): number[] => {
  if (fromSize <= 0) return cuts.map(() => 0);
  return cuts.map((cut, index) => {
    if (index === 0) return 0;
    if (index === cuts.length - 1) return Math.round(toSize);
    return Math.round((cut / fromSize) * toSize);
  });
};

export const createSavedCropConfig = (
  imageSize: ImageSize,
  config: SliceConfig,
  columnCuts: number[],
  rowCuts: number[],
): SavedCropConfig => ({
  sourceWidth: imageSize.width,
  sourceHeight: imageSize.height,
  config: { ...config },
  columnCuts: [...columnCuts],
  rowCuts: [...rowCuts],
});

export const applySavedCropConfig = (
  saved: SavedCropConfig,
  imageSize: ImageSize,
): { config: SliceConfig; columnCuts: number[]; rowCuts: number[] } => ({
  config: { ...saved.config },
  columnCuts: scaleCuts(saved.columnCuts, saved.sourceWidth, imageSize.width),
  rowCuts: scaleCuts(saved.rowCuts, saved.sourceHeight, imageSize.height),
});
```

- [ ] **Step 4: Run tests to verify GREEN**

Run: `npm test`

Expected: PASS.

### Task 2: Fixed Output Geometry

**Files:**
- Create: `utils/outputGeometry.ts`
- Modify: `tests/cutGeometry.test.ts`

- [ ] **Step 1: Write failing tests**

Append these tests to `tests/cutGeometry.test.ts`:

```ts
import { getContainDrawRect } from '../utils/outputGeometry.ts';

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
```

- [ ] **Step 2: Run tests to verify RED**

Run: `npm test`

Expected: FAIL because `utils/outputGeometry.ts` does not exist.

- [ ] **Step 3: Implement geometry helper**

Create `utils/outputGeometry.ts`:

```ts
export interface ContainDrawRect {
  dx: number;
  dy: number;
  drawWidth: number;
  drawHeight: number;
}

export const getContainDrawRect = (
  sourceWidth: number,
  sourceHeight: number,
  outputWidth: number,
  outputHeight: number,
): ContainDrawRect => {
  const scale = Math.min(outputWidth / sourceWidth, outputHeight / sourceHeight);
  const drawWidth = Math.round(sourceWidth * scale);
  const drawHeight = Math.round(sourceHeight * scale);

  return {
    dx: Math.floor((outputWidth - drawWidth) / 2),
    dy: Math.floor((outputHeight - drawHeight) / 2),
    drawWidth,
    drawHeight,
  };
};
```

- [ ] **Step 4: Run tests to verify GREEN**

Run: `npm test`

Expected: PASS.

### Task 3: Fixed Output Export

**Files:**
- Modify: `utils/imageProcessing.ts`
- Modify: `App.tsx`
- Modify: `types.ts`

- [ ] **Step 1: Extend `sliceImage` parameters**

Add optional parameters after `rowCuts`:

```ts
fixedOutput: boolean = false,
outputWidth: number = 240,
outputHeight: number = 240,
```

- [ ] **Step 2: Draw to fixed canvas when enabled**

Inside each slice promise, use:

```ts
const canvasWidth = fixedOutput ? outputWidth : sW;
const canvasHeight = fixedOutput ? outputHeight : sH;
canvas.width = canvasWidth;
canvas.height = canvasHeight;

if (format === 'jpg') {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
}

if (fixedOutput) {
  const drawRect = getContainDrawRect(sW, sH, canvasWidth, canvasHeight);
  ctx.drawImage(img, sX, sY, sW, sH, drawRect.dx, drawRect.dy, drawRect.drawWidth, drawRect.drawHeight);
} else {
  ctx.drawImage(img, sX, sY, sW, sH, 0, 0, sW, sH);
}
```

- [ ] **Step 3: Pass config from `App.tsx`**

Initialize config with:

```ts
fixedOutput: true,
outputWidth: 240,
outputHeight: 240,
```

Pass those values into `sliceImage`.

- [ ] **Step 4: Verify**

Run: `npm test`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

### Task 4: Save and Apply UI

**Files:**
- Modify: `App.tsx`
- Modify: `constants.ts`
- Modify: `types.ts`

- [ ] **Step 1: Add translation keys**

Add these to `Translations` and both locale objects:

```ts
savedCropConfig: string;
saveConfig: string;
applyConfig: string;
outputSize: string;
fixedOutput: string;
```

- [ ] **Step 2: Add saved config state and handlers**

In `App.tsx`, add:

```ts
const [savedCropConfig, setSavedCropConfig] = useState<SavedCropConfig | null>(null);

const handleSaveCropConfig = () => {
  if (!imageSize) return;
  setSavedCropConfig(createSavedCropConfig(imageSize, config, columnCuts, rowCuts));
};

const handleApplyCropConfig = () => {
  if (!imageSize || !savedCropConfig) return;
  const applied = applySavedCropConfig(savedCropConfig, imageSize);
  setConfig(applied.config);
  setColumnCuts(applied.columnCuts);
  setRowCuts(applied.rowCuts);
};
```

- [ ] **Step 3: Preserve saved config on reset**

Keep `handleReset` clearing only current image/session state. Do not call `setSavedCropConfig(null)`.

- [ ] **Step 4: Add controls to settings panel**

Add a `Saved crop config` block with save and apply buttons. Add an `Output size` block with a fixed-output checkbox and numeric width/height inputs.

- [ ] **Step 5: Verify**

Run: `npm test`

Expected: PASS.

Run: `npm run build`

Expected: PASS.
