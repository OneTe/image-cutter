import type { OutputFormat } from '../types';

export interface GroupedExportImage {
  src: string;
  name: string;
}

export const getGroupedFramePath = (
  row: number,
  col: number,
  frameIndex: number,
  format: OutputFormat,
): string => {
  const ext = format === 'png' ? 'png' : 'jpg';
  const frame = String(frameIndex + 1).padStart(3, '0');

  return `expression_${row}_${col}/frame_${frame}.${ext}`;
};
