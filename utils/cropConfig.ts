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
