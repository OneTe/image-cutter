# Draggable Grid Cuts Design

## Goal

ImageCutter should keep its current rows and columns workflow, but each internal horizontal and vertical cut line should be draggable in the preview. The downloaded slices must use the same boundaries the user sees on the image.

## Current Behavior

The app stores only `rows`, `cols`, output format, and trim settings. The preview uses a CSS grid with equal `1fr` tracks, and `sliceImage` computes each source rectangle from `image.width / cols` and `image.height / rows`. This makes all slice boundaries fixed and evenly spaced.

## Target Behavior

Rows and columns still determine the number of output slices. For `cols = 3`, the preview has two draggable vertical cut lines. For `rows = 4`, the preview has three draggable horizontal cut lines.

The app stores explicit image-space cut boundaries:

- `columnCuts`: pixel positions from left to right, including `0` and image width.
- `rowCuts`: pixel positions from top to bottom, including `0` and image height.

Dragging a line updates its corresponding internal boundary. Lines cannot cross neighboring lines, and every segment must keep at least one pixel of width or height. When rows, columns, or image size changes, cut arrays are reset to evenly spaced boundaries for the new grid.

## Export Behavior

Export uses adjacent cut boundaries instead of equal cell math:

```text
x = columnCuts[col]
y = rowCuts[row]
w = columnCuts[col + 1] - columnCuts[col]
h = rowCuts[row + 1] - rowCuts[row]
```

Existing `trimX` and `trimY` are applied inside each variable-sized cell. If trimming removes the full width or height of a cell, that slice is skipped, matching the current invalid-slice behavior.

## UI Behavior

The preview image becomes the pointer interaction surface. Internal cut lines are rendered as draggable handles over the image:

- Vertical handles use horizontal resize cursors.
- Horizontal handles use vertical resize cursors.
- Drag calculations convert pointer coordinates from the displayed image box back to original image pixels.
- The preview overlay should still show all slice cells and trim boxes, but based on explicit cut boundaries rather than CSS grid equal tracks.

## Implementation Notes

Add small pure helpers for cut-array math so the risky parts are testable without browser drag events:

- Create evenly spaced cuts.
- Clamp a moved cut between its neighbors.
- Convert cut boundaries into crop rectangles.

Update `sliceImage` to accept optional explicit cut arrays. Keep the old rows/cols signature behavior available through the new helper path so current behavior remains compatible when cuts are not provided.

## Verification

Build verification:

- `npm run build`

Manual behavior checks:

- Upload an image.
- Set rows and columns.
- Drag each internal vertical and horizontal line.
- Confirm the generated preview count remains `rows * cols`, except cells invalidated by extreme trim.
- Download the ZIP and confirm slice boundaries match the visible dragged lines.
