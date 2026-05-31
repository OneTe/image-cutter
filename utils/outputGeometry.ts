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
