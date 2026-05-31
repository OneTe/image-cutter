# Edge Background Removal Design

## Goal

ImageCutter should optionally remove the white background around expression frames while preserving white regions inside the character outline.

## Target Behavior

The app adds a `Remove white background` switch. It is off by default.

When enabled for PNG output:

- White and near-white pixels connected to the crop area's outer edge become transparent.
- White pixels enclosed by non-white outline pixels remain visible.
- Gray or colored outline pixels remain visible.
- Preview thumbnails show transparent areas over the existing checker-like preview background.

The feature is designed for expression images where the character has gray outlines and white interior details. A whole-image color replacement is not acceptable because it would erase interior whites.

## Algorithm

For each cropped slice, before drawing into the fixed output canvas:

1. Draw the cropped source rectangle into a temporary canvas at crop size.
2. Read pixel data.
3. Start flood fill from all four edges.
4. Flood only through near-white pixels.
5. Set alpha to `0` for visited pixels.
6. Draw the processed temporary canvas into the final output canvas.

The default near-white threshold is `245` for red, green, and blue channels.

## JPEG Behavior

JPEG does not support transparency. If JPG is selected, the switch can remain visible but removal is only applied to PNG export.

## Verification

Automated checks:

- Edge-connected white pixels become transparent.
- Interior white pixels surrounded by gray outline remain opaque.
- Gray outline pixels remain opaque.
- `npm test`
- `npm run build`
