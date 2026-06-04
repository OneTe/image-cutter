import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { TEXTS } from './constants';
import { Language, SavedCropConfig, SlicedImage, SliceConfig, UploadedImage } from './types';
import { sliceImage, downloadAsZip, downloadGroupedFramesAsZip, downloadGroupedGifsAsZip } from './utils/imageProcessing';
import { createEvenCuts, cutsToCropRects, moveCut } from './utils/cutGeometry';
import { applySavedCropConfig, createSavedCropConfig } from './utils/cropConfig';
import HelpModal from './components/HelpModal';
import Sidebar from './components/Sidebar';
import LandingView from './components/LandingView';
import ImageCanvas from './components/ImageCanvas';
import SlicesPreview from './components/SlicesPreview';
import SettingsSidebar from './components/SettingsSidebar';
import Footer from './components/Footer';
import Toast, { ToastType } from './components/Toast';

interface ToastState {
  message: string;
  type: ToastType;
}

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('en');
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [config, setConfig] = useState<SliceConfig>({
    rows: 2,
    cols: 2,
    format: 'png',
    trimX: 0,
    trimY: 0,
    fixedOutput: true,
    outputWidth: 240,
    outputHeight: 240,
    removeWhiteBackground: false,
    gifDelayMs: 120,
    gifMaxSizeKb: 500
  });
  const [slicedImages, setSlicedImages] = useState<SlicedImage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [columnCuts, setColumnCuts] = useState<number[]>([]);
  const [rowCuts, setRowCuts] = useState<number[]>([]);
  const [savedCropConfig, setSavedCropConfig] = useState<SavedCropConfig | null>(null);
  const [gifDelayText, setGifDelayText] = useState('120');
  const [gifMaxSizeText, setGifMaxSizeText] = useState('500');
  const [toast, setToast] = useState<ToastState | null>(null);
  const imageFrameRef = useRef<HTMLDivElement>(null);
  const keepCutsOnNextGridSync = useRef(false);
  
  const texts = TEXTS[lang];
  const activeImage = uploadedImages[activeImageIndex] ?? null;
  const imageFile = activeImage?.file ?? null;
  const imageSrc = activeImage?.src ?? null;
  const imageSize = activeImage?.size ?? null;

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    setGifDelayText(String(config.gifDelayMs));
  }, [config.gifDelayMs]);

  useEffect(() => {
    setGifMaxSizeText(String(config.gifMaxSizeKb));
  }, [config.gifMaxSizeKb]);

  useEffect(() => {
    if (!imageSize) return;
    if (keepCutsOnNextGridSync.current) {
      keepCutsOnNextGridSync.current = false;
      return;
    }

    setColumnCuts(createEvenCuts(imageSize.width, config.cols));
    setRowCuts(createEvenCuts(imageSize.height, config.rows));
  }, [imageSize?.width, imageSize?.height, config.cols, config.rows]);

  const cropRects = useMemo(() => {
    if (
      !imageSize ||
      columnCuts.length !== config.cols + 1 ||
      rowCuts.length !== config.rows + 1
    ) {
      return [];
    }

    return cutsToCropRects(columnCuts, rowCuts);
  }, [columnCuts, config.cols, config.rows, imageSize, rowCuts]);

  useEffect(() => {
    if (!imageSrc || !imageSize || cropRects.length === 0) return;

    const generateSlices = async () => {
      setIsProcessing(true);
      try {
        await new Promise(r => setTimeout(r, 100)); 
        const slices = await sliceImage(
          imageSrc,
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
        setSlicedImages(slices);
      } catch (error) {
        console.error("Failed to slice image:", error);
      } finally {
        setIsProcessing(false);
      }
    };

    const timer = setTimeout(generateSlices, 300);
    return () => clearTimeout(timer);
  }, [columnCuts, config, cropRects.length, imageSize, imageSrc, rowCuts]);

  const loadUploadedImage = (file: File): Promise<UploadedImage> => (
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const src = e.target?.result as string;
        const img = new Image();

        img.onload = () => {
          resolve({
            file,
            src,
            size: { width: img.width, height: img.height },
          });
        };

        img.onerror = reject;
        img.src = src;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    })
  );

  const handleImagesSelect = async (files: File[]) => {
    const images = await Promise.all(files.map(loadUploadedImage));
    setUploadedImages(images);
    setActiveImageIndex(0);
    setSlicedImages([]);
    showToast(lang === 'en' ? 'Images uploaded successfully' : '图片上传成功');
  };

  const handleReset = () => {
    setUploadedImages([]);
    setActiveImageIndex(0);
    setColumnCuts([]);
    setRowCuts([]);
    setSlicedImages([]);
    setConfig({
      rows: 2,
      cols: 2,
      format: 'png',
      trimX: 0,
      trimY: 0,
      fixedOutput: true,
      outputWidth: 240,
      outputHeight: 240,
      removeWhiteBackground: false,
      gifDelayMs: 120,
      gifMaxSizeKb: 500
    });
  };

  const handleDownload = async () => {
    if (slicedImages.length === 0) return;
    showToast(lang === 'en' ? 'Preparing your download...' : '正在准备下载...', 'info');
    await downloadAsZip(slicedImages, imageFile ? `sliced_${imageFile.name}.zip` : 'image.zip');
    showToast(lang === 'en' ? 'Download started!' : '下载已开始！');
  };

  const handleGroupedDownload = async () => {
    if (uploadedImages.length === 0 || cropRects.length === 0) return;

    setIsProcessing(true);
    showToast(lang === 'en' ? 'Processing grouped frames...' : '正在处理分组帧...', 'info');
    try {
      await downloadGroupedFramesAsZip(
        uploadedImages.map((image) => ({ src: image.src, name: image.file.name })),
        config,
        columnCuts,
        rowCuts,
        'grouped_expressions.zip',
      );
      showToast(lang === 'en' ? 'Grouped export complete!' : '分组导出完成！');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGifDownload = async () => {
    if (uploadedImages.length === 0 || cropRects.length === 0) return;

    setIsProcessing(true);
    showToast(lang === 'en' ? 'Generating GIFs...' : '正在生成 GIF...', 'info');
    try {
      await downloadGroupedGifsAsZip(
        uploadedImages.map((image) => ({ src: image.src, name: image.file.name })),
        config,
        columnCuts,
        rowCuts,
        'grouped_gifs.zip',
      );
      showToast(lang === 'en' ? 'GIF export complete!' : 'GIF 导出完成！');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGifDelayChange = (value: string) => {
    setGifDelayText(value);
    if (value === '') return;

    const parsed = parseInt(value, 10);
    if (!Number.isNaN(parsed) && parsed >= 20) {
      setConfig((current) => ({ ...current, gifDelayMs: parsed }));
    }
  };

  const handleGifDelayBlur = () => {
    const parsed = parseInt(gifDelayText, 10);
    const nextValue = Number.isNaN(parsed) || parsed < 20 ? 20 : parsed;
    setGifDelayText(String(nextValue));
    setConfig((current) => ({ ...current, gifDelayMs: nextValue }));
  };

  const handleGifMaxSizeChange = (value: string) => {
    setGifMaxSizeText(value);
    if (value === '') return;

    const parsed = parseInt(value, 10);
    if (!Number.isNaN(parsed) && parsed >= 1) {
      setConfig((current) => ({ ...current, gifMaxSizeKb: parsed }));
    }
  };

  const handleGifMaxSizeBlur = () => {
    const parsed = parseInt(gifMaxSizeText, 10);
    const nextValue = Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
    setGifMaxSizeText(String(nextValue));
    setConfig((current) => ({ ...current, gifMaxSizeKb: nextValue }));
  };

  const handleSaveCropConfig = () => {
    if (!imageSize) return;
    setSavedCropConfig(createSavedCropConfig(imageSize, config, columnCuts, rowCuts));
    showToast(lang === 'en' ? 'Crop configuration saved' : '裁切配置已保存');
  };

  const handleApplyCropConfig = () => {
    if (!imageSize || !savedCropConfig) return;

    const applied = applySavedCropConfig(savedCropConfig, imageSize);
    keepCutsOnNextGridSync.current = true;
    setConfig(applied.config);
    setColumnCuts(applied.columnCuts);
    setRowCuts(applied.rowCuts);
    showToast(lang === 'en' ? 'Configuration applied' : '配置已应用');
  };

  const getPointerValue = (event: React.PointerEvent<HTMLElement>, axis: 'x' | 'y') => {
    if (!imageSize || !imageFrameRef.current) return null;

    const bounds = imageFrameRef.current.getBoundingClientRect();
    const rawValue = axis === 'x'
      ? ((event.clientX - bounds.left) / bounds.width) * imageSize.width
      : ((event.clientY - bounds.top) / bounds.height) * imageSize.height;

    return rawValue;
  };

  const handleCutPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleCutPointerMove = (
    axis: 'x' | 'y',
    index: number,
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;

    const nextValue = getPointerValue(event, axis);
    if (nextValue === null) return;

    if (axis === 'x') {
      setColumnCuts((cuts) => moveCut(cuts, index, nextValue));
    } else {
      setRowCuts((cuts) => moveCut(cuts, index, nextValue));
    }
  };

  const handleCutPointerEnd = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} texts={texts} />
      
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}

      <Sidebar 
        texts={texts} 
        lang={lang} 
        setLang={setLang} 
        setShowHelp={setShowHelp} 
        onReset={handleReset} 
      />

      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 overflow-y-scroll">
          {!imageSrc ? (
            <LandingView 
              texts={texts} 
              setShowHelp={setShowHelp} 
              onImagesSelected={handleImagesSelect} 
            />
          ) : (
            <div className="p-4 lg:p-8 max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 h-full animate-in slide-in-from-bottom-4 duration-500">
              <div className="lg:col-span-8 flex flex-col gap-6">
                <ImageCanvas 
                  imageSrc={imageSrc}
                  imageSize={imageSize}
                  columnCuts={columnCuts}
                  rowCuts={rowCuts}
                  cropRects={cropRects}
                  config={config}
                  activeImageIndex={activeImageIndex}
                  uploadedImages={uploadedImages}
                  setActiveImageIndex={setActiveImageIndex}
                  onCutPointerDown={handleCutPointerDown}
                  onCutPointerMove={handleCutPointerMove}
                  onCutPointerEnd={handleCutPointerEnd}
                  imageFrameRef={imageFrameRef}
                  texts={texts}
                />

                <SlicesPreview 
                  slicedImages={slicedImages}
                  isProcessing={isProcessing}
                  config={config}
                  texts={texts}
                />
              </div>

              <div className="lg:col-span-4 space-y-6">
                <SettingsSidebar 
                  config={config}
                  setConfig={setConfig}
                  savedCropConfig={savedCropConfig}
                  handleSaveCropConfig={handleSaveCropConfig}
                  handleApplyCropConfig={handleApplyCropConfig}
                  handleReset={handleReset}
                  handleDownload={handleDownload}
                  handleGroupedDownload={handleGroupedDownload}
                  handleGifDownload={handleGifDownload}
                  gifDelayText={gifDelayText}
                  handleGifDelayChange={handleGifDelayChange}
                  handleGifDelayBlur={handleGifDelayBlur}
                  gifMaxSizeText={gifMaxSizeText}
                  handleGifMaxSizeChange={handleGifMaxSizeChange}
                  handleGifMaxSizeBlur={handleGifMaxSizeBlur}
                  isProcessing={isProcessing}
                  uploadedImagesCount={uploadedImages.length}
                  cropRectsCount={cropRects.length}
                  texts={texts}
                />
              </div>
            </div>
          )}
        </main>
        {!imageSrc && <Footer />}
      </div>
    </div>
  );
};

export default App;
