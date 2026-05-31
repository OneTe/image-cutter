
import JSZip from 'jszip';
import FileSaver from 'file-saver';
import { SlicedImage, OutputFormat, SliceConfig } from '../types';
import { createEvenCuts, cutsToCropRects } from './cutGeometry';
import { getContainDrawRect } from './outputGeometry';
import { removeEdgeConnectedWhitePixels } from './backgroundRemoval';
import { getGroupedFramePath, type GroupedExportImage } from './groupedExport';
import { encodeGifWithinSize, getGroupedGifPath, type GifFrame } from './gifExport';

export const sliceImage = async (
  imageSrc: string,
  rows: number,
  cols: number,
  format: OutputFormat,
  trimX: number = 0,
  trimY: number = 0,
  columnCuts?: number[],
  rowCuts?: number[],
  fixedOutput: boolean = false,
  outputWidth: number = 240,
  outputHeight: number = 240,
  removeWhiteBackground: boolean = false,
): Promise<SlicedImage[]> => {
  return new Promise((resolve, reject) => {
    // Basic validation to prevent errors if input is cleared (0)
    if (!rows || rows < 1 || !cols || cols < 1) {
        resolve([]);
        return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    
    // Better implementation of the loop handling
    img.onload = async () => {
       const resolvedColumnCuts = columnCuts?.length === cols + 1
        ? columnCuts
        : createEvenCuts(img.width, cols);
       const resolvedRowCuts = rowCuts?.length === rows + 1
        ? rowCuts
        : createEvenCuts(img.height, rows);
       const cropRects = cutsToCropRects(resolvedColumnCuts, resolvedRowCuts);
       const promises: Promise<SlicedImage | null>[] = [];
       let idCounter = 0;

       for (const rect of cropRects) {
          const currentId = idCounter++;
          
          const sX = rect.x + trimX;
          const sY = rect.y + trimY;
          const sW = rect.width - (trimX * 2);
          const sH = rect.height - (trimY * 2);

          if (sW <= 0 || sH <= 0) {
            promises.push(Promise.resolve(null));
            continue;
          }

          const p = new Promise<SlicedImage | null>((res) => {
              const canvas = document.createElement('canvas');
              const safeOutputWidth = Math.max(1, Math.round(outputWidth));
              const safeOutputHeight = Math.max(1, Math.round(outputHeight));
              const canvasWidth = fixedOutput ? safeOutputWidth : sW;
              const canvasHeight = fixedOutput ? safeOutputHeight : sH;
              canvas.width = canvasWidth;
              canvas.height = canvasHeight;
              const ctx = canvas.getContext('2d');
              if (!ctx) { res(null); return; }

              const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
              const ext = format === 'png' ? '.png' : '.jpg';
              let source: CanvasImageSource = img;
              let sourceX = sX;
              let sourceY = sY;

              if (format === 'jpg') {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvasWidth, canvasHeight);
              }

              if (removeWhiteBackground && format === 'png') {
                const sourceCanvas = document.createElement('canvas');
                sourceCanvas.width = sW;
                sourceCanvas.height = sH;
                const sourceCtx = sourceCanvas.getContext('2d');

                if (!sourceCtx) { res(null); return; }

                sourceCtx.drawImage(img, sX, sY, sW, sH, 0, 0, sW, sH);
                const imageData = sourceCtx.getImageData(0, 0, sW, sH);
                const processed = removeEdgeConnectedWhitePixels({
                  data: imageData.data,
                  width: imageData.width,
                  height: imageData.height,
                });

                imageData.data.set(processed.data);
                sourceCtx.putImageData(imageData, 0, 0);
                source = sourceCanvas;
                sourceX = 0;
                sourceY = 0;
              }

              if (fixedOutput) {
                const drawRect = getContainDrawRect(sW, sH, canvasWidth, canvasHeight);
                ctx.drawImage(
                  source,
                  sourceX,
                  sourceY,
                  sW,
                  sH,
                  drawRect.dx,
                  drawRect.dy,
                  drawRect.drawWidth,
                  drawRect.drawHeight,
                );
              } else {
                ctx.drawImage(source, sourceX, sourceY, sW, sH, 0, 0, sW, sH);
              }

              canvas.toBlob((blob) => {
                if (blob) {
                  res({
                    id: currentId,
                    url: URL.createObjectURL(blob),
                    blob,
                    fileName: `slice_${rect.row}_${rect.col}${ext}`
                  });
                } else {
                  res(null);
                }
              }, mimeType, 0.9);
          });
          promises.push(p);
       }

       try {
         const results = await Promise.all(promises);
         const validImages = results.filter((i): i is SlicedImage => i !== null);
         validImages.sort((a, b) => a.id - b.id);
         resolve(validImages);
       } catch (e) {
         reject(e);
       }
    };

    img.onerror = (err) => reject(err);
    img.src = imageSrc;
  });
};

export const downloadAsZip = async (images: SlicedImage[], zipName: string = 'image.zip') => {
  const zip = new JSZip();
  const folder = zip.folder("slices");

  if (!folder) return;

  images.forEach((img) => {
    folder.file(img.fileName, img.blob);
  });

  const content = await zip.generateAsync({ type: "blob" });
  
  // Handle different export patterns for file-saver
  const save = (FileSaver as any).saveAs || FileSaver;
  save(content, zipName);
};

export const downloadGroupedFramesAsZip = async (
  images: GroupedExportImage[],
  config: SliceConfig,
  columnCuts: number[],
  rowCuts: number[],
  zipName: string = 'grouped_expressions.zip',
) => {
  const zip = new JSZip();

  for (let frameIndex = 0; frameIndex < images.length; frameIndex += 1) {
    const slices = await sliceImage(
      images[frameIndex].src,
      config.rows,
      config.cols,
      config.format,
      config.trimX,
      config.trimY,
      columnCuts,
      rowCuts,
      config.fixedOutput,
      config.outputWidth,
      config.outputHeight,
      config.removeWhiteBackground,
    );

    slices.forEach((slice) => {
      const row = Math.floor(slice.id / config.cols);
      const col = slice.id % config.cols;
      zip.file(getGroupedFramePath(row, col, frameIndex, config.format), slice.blob);
    });
  }

  const content = await zip.generateAsync({ type: 'blob' });
  const save = (FileSaver as any).saveAs || FileSaver;
  save(content, zipName);
};

const blobToImageData = async (blob: Blob): Promise<ImageData> => {
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    bitmap.close();
    throw new Error('Could not create canvas context.');
  }

  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  return ctx.getImageData(0, 0, canvas.width, canvas.height);
};

export const downloadGroupedGifsAsZip = async (
  images: GroupedExportImage[],
  config: SliceConfig,
  columnCuts: number[],
  rowCuts: number[],
  zipName: string = 'grouped_gifs.zip',
) => {
  const zip = new JSZip();
  const frameSlices = [];
  const gifConfig: SliceConfig = {
    ...config,
    format: 'png',
    fixedOutput: true,
  };

  for (const image of images) {
    frameSlices.push(await sliceImage(
      image.src,
      gifConfig.rows,
      gifConfig.cols,
      gifConfig.format,
      gifConfig.trimX,
      gifConfig.trimY,
      columnCuts,
      rowCuts,
      gifConfig.fixedOutput,
      gifConfig.outputWidth,
      gifConfig.outputHeight,
      gifConfig.removeWhiteBackground,
    ));
  }

  const totalSlices = gifConfig.rows * gifConfig.cols;

  for (let sliceIndex = 0; sliceIndex < totalSlices; sliceIndex += 1) {
    const row = Math.floor(sliceIndex / gifConfig.cols);
    const col = sliceIndex % gifConfig.cols;
    const frames: GifFrame[] = [];

    for (const slices of frameSlices) {
      const slice = slices.find((item) => item.id === sliceIndex);
      if (slice) {
        frames.push({ imageData: await blobToImageData(slice.blob) });
      }
    }

    if (frames.length === 0) continue;

    const firstFrame = frames[0].imageData;
    const gifBlob = await encodeGifWithinSize(
      frames,
      firstFrame.width,
      firstFrame.height,
      gifConfig.gifDelayMs,
      gifConfig.gifMaxSizeKb,
    );

    zip.file(getGroupedGifPath(row, col), gifBlob);
  }

  const content = await zip.generateAsync({ type: 'blob' });
  const save = (FileSaver as any).saveAs || FileSaver;
  save(content, zipName);
};
