# Crop Config and 240 Output Design

## Goal

ImageCutter should let users reuse the exact crop setup from one frame on later frames, and export each expression frame as a stable 240 x 240 image without stretching.

## Current Behavior

The app can upload one image, set rows and columns, drag internal cut lines, trim edges, preview slices, and download a ZIP. The existing `Reset` action clears the current image and returns to the upload screen.

## Target Behavior

The existing `Reset` action keeps its current meaning: clear the current image, generated slices, current cut state, and settings, then return to the upload screen.

The app adds a separate saved crop configuration flow:

- `Save config` stores the current rows, columns, format, trim values, and explicit cut lines.
- `Apply config` restores the saved rows, columns, format, trim values, and cut lines onto the currently uploaded image.
- Because the user's five AI-generated frames have the same original dimensions, saved cut lines are restored at the exact same pixel positions.
- If a future uploaded image has a different size, the same saved config can still be applied by mapping saved cut positions proportionally to the new image size.
- A reset of the current image does not delete the saved crop configuration.

The app adds fixed-size output settings:

- Fixed output defaults to enabled.
- Output width defaults to `240`.
- Output height defaults to `240`.
- Export uses a contain-fit strategy: the cropped source is scaled uniformly to fit inside the target box, centered, and padded with transparent pixels for PNG output.
- The image is never stretched non-uniformly.
- For JPG output, padding uses white because JPEG does not support transparency.

## UI Behavior

The settings panel gains a `Saved crop config` section with:

- `Save config`
- `Apply config`

`Apply config` is disabled until a config has been saved. Uploading a new image does not automatically apply the saved config; users must click `Apply config` so unrelated images are not modified unexpectedly.

The settings panel gains an `Output size` section with:

- A checkbox or toggle for fixed output size.
- Numeric width and height fields.

The default setting is fixed `240 x 240`, matching the expression-frame use case.

## Export Behavior

`sliceImage` keeps using explicit crop rectangles from `columnCuts` and `rowCuts`. After trim is applied, each valid cropped source rectangle is drawn to the output canvas.

When fixed output is enabled:

```text
scale = min(outputWidth / sourceWidth, outputHeight / sourceHeight)
drawWidth = round(sourceWidth * scale)
drawHeight = round(sourceHeight * scale)
dx = floor((outputWidth - drawWidth) / 2)
dy = floor((outputHeight - drawHeight) / 2)
```

This keeps every exported frame exactly the same pixel dimensions and prevents animation jitter caused by slightly different crop sizes.

## Verification

Automated checks:

- Unit tests cover saving and applying cut configs across equal and different image sizes.
- Unit tests cover contain-fit draw geometry for fixed 240 x 240 output.
- `npm test`
- `npm run build`

Manual checks:

- Upload frame 1, drag crop lines, save config.
- Reset or upload frame 2, apply config.
- Confirm crop lines match the saved frame positions.
- Download PNG slices and confirm each generated file is 240 x 240.
