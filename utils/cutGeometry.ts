import type { CropRect } from '../types';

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
