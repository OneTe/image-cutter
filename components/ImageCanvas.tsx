import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import { SliceConfig, CropRect, Translations, UploadedImage } from '../types';

interface ImageCanvasProps {
  imageSrc: string;
  imageSize: { width: number; height: number } | null;
  columnCuts: number[];
  rowCuts: number[];
  cropRects: CropRect[];
  config: SliceConfig;
  activeImageIndex: number;
  uploadedImages: UploadedImage[];
  setActiveImageIndex: (index: number) => void;
  onCutPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => void;
  onCutPointerMove: (axis: 'x' | 'y', index: number, event: React.PointerEvent<HTMLButtonElement>) => void;
  onCutPointerEnd: (event: React.PointerEvent<HTMLButtonElement>) => void;
  imageFrameRef: React.RefObject<HTMLDivElement | null>;
  texts: Translations;
}

const ImageCanvas: React.FC<ImageCanvasProps> = ({
  imageSrc,
  imageSize,
  columnCuts,
  rowCuts,
  cropRects,
  config,
  activeImageIndex,
  uploadedImages,
  setActiveImageIndex,
  onCutPointerDown,
  onCutPointerMove,
  onCutPointerEnd,
  imageFrameRef,
  texts,
}) => {
  const [activeCut, setActiveCut] = useState<{ axis: 'x' | 'y'; index: number } | null>(null);

  const getRectStyle = (rect: any): React.CSSProperties => {
    if (!imageSize) return {};
    return {
      left: `${(rect.x / imageSize.width) * 100}%`,
      top: `${(rect.y / imageSize.height) * 100}%`,
      width: `${(rect.width / imageSize.width) * 100}%`,
      height: `${(rect.height / imageSize.height) * 100}%`,
    };
  };

  const getTrimStyle = (rect: any): React.CSSProperties => {
    const horizontal = Math.min(49, rect.width > 0 ? (config.trimX / rect.width) * 100 : 0);
    const vertical = Math.min(49, rect.height > 0 ? (config.trimY / rect.height) * 100 : 0);
    return {
      top: `${vertical}%`,
      bottom: `${vertical}%`,
      left: `${horizontal}%`,
      right: `${horizontal}%`,
    };
  };

  const widthLabel = config.fixedOutput
    ? `${Math.max(1, Math.round(config.outputWidth))}`
    : "auto";

  const heightLabel = config.fixedOutput
    ? `${Math.max(1, Math.round(config.outputHeight))}`
    : "auto";

  return (
    <div className="bg-white/60 backdrop-blur-xl rounded-[2.5rem] border border-white/80 shadow-2xl shadow-emerald-900/5 overflow-hidden flex flex-col transition-all hover:shadow-emerald-900/10 h-full">
      {/* Canvas Header */}
      <div className="p-6 border-b border-gray-100/50 flex items-center justify-between bg-white/40 backdrop-blur-md sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-emerald-100 shrink-0 border border-emerald-50 bg-white p-0.5">
            <img src="/logo.png" alt="Logo" className="w-full h-full object-cover rounded-lg" />
          </div>
          <h3 className="font-black text-gray-800 text-xl tracking-tight">
            {texts.slicePreview}
          </h3>
        </div>
        
        <div className="flex items-center gap-3">
           <div className="hidden md:flex items-center gap-4 bg-white/80 px-4 py-2 rounded-2xl border border-white shadow-sm backdrop-blur-sm">
            {imageSize && (
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-emerald-600/50 uppercase tracking-widest leading-none mb-1">{texts.originalSize}</span>
                <span className="font-mono text-xs font-bold text-gray-600">{imageSize.width} × {imageSize.height}</span>
              </div>
            )}
            <div className="w-px bg-gray-200 h-6"></div>
            {imageSize && (
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest leading-none mb-1">{texts.sliceSize}</span>
                <span className="font-mono text-xs font-bold text-emerald-600">{widthLabel} × {heightLabel}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Frame Selector (Glass Tab Bar) */}
      {uploadedImages.length > 1 && (
        <div className="px-6 py-3 border-b border-gray-50/50 bg-white/30 backdrop-blur-sm overflow-hidden">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar no-scrollbar">
            {uploadedImages.map((image, index) => (
              <button
                key={`${image.file.name}-${index}`}
                type="button"
                onClick={() => setActiveImageIndex(index)}
                className={`shrink-0 h-10 px-4 rounded-xl border text-xs font-black transition-all duration-300 flex items-center gap-2 ${
                  activeImageIndex === index
                    ? 'bg-emerald-500 text-white border-emerald-400 shadow-lg shadow-emerald-200'
                    : 'bg-white/60 text-gray-500 border-white hover:border-emerald-200 hover:text-emerald-600'
                }`}
                title={image.file.name}
              >
                <span className="opacity-50">#</span>
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      )}
      
      {/* Main Canvas Area */}
      <div className="flex-1 relative bg-emerald-50/20 p-8 lg:p-12 flex items-center justify-center overflow-auto min-h-[440px]">
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px]"></div>
        
        <div 
          ref={imageFrameRef} 
          className="relative shadow-2xl shadow-emerald-900/10 rounded-lg bg-white p-1 transition-transform duration-500 touch-none select-none"
        >
          <img 
            src={imageSrc} 
            alt="Original" 
            draggable={false}
            className="max-w-full max-h-[60vh] object-contain block relative z-0 rounded-sm"
          />
          
          {/* Interactive Grid Overlay */}
          <div className="absolute inset-1 z-10 overflow-hidden rounded-sm">
            {/* Rects with Trim info */}
            {cropRects.map((rect) => (
               <div
                 key={`${rect.row}-${rect.col}`}
                 className="absolute border-r border-b border-emerald-500/30 overflow-hidden pointer-events-none"
                 style={getRectStyle(rect)}
               >
                 {(config.trimX > 0 || config.trimY > 0) && (
                   <div 
                    className="absolute border border-red-500/40 border-dashed bg-red-400/5 transition-all"
                    style={getTrimStyle(rect)}
                   ></div>
                 )}
               </div>
            ))}

            {/* Vertical Draggable Lines */}
            {columnCuts.slice(1, -1).map((cut, offset) => {
              const index = offset + 1;
              const isActive = activeCut?.axis === 'x' && activeCut.index === index;

              return (
                <button
                  key={`col-cut-${index}`}
                  type="button"
                  onPointerDown={(e) => {
                    setActiveCut({ axis: 'x', index });
                    onCutPointerDown(e);
                  }}
                  onPointerMove={(e) => onCutPointerMove('x', index, e)}
                  onPointerUp={(e) => {
                    setActiveCut(null);
                    onCutPointerEnd(e);
                  }}
                  onPointerCancel={() => setActiveCut(null)}
                  className="absolute top-0 bottom-0 z-20 w-8 -translate-x-1/2 cursor-col-resize touch-none group outline-none"
                  style={{ left: `${imageSize ? (cut / imageSize.width) * 100 : 0}%` }}
                >
                  <div className={`
                    mx-auto h-full w-[3px] transition-all duration-300 shadow-[0_0_10px_rgba(16,185,129,0)]
                    ${isActive ? 'bg-emerald-500 scale-x-150 shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-emerald-400/40 group-hover:bg-emerald-400'}
                  `}></div>
                  
                  {/* Glass Handle */}
                  <div className={`
                    absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-10 rounded-2xl border-2 transition-all duration-300 flex items-center justify-center backdrop-blur-md
                    ${isActive ? 'bg-emerald-500 border-emerald-400 scale-110 shadow-xl' : 'bg-white/90 border-emerald-100 opacity-0 group-hover:opacity-100 group-hover:shadow-lg'}
                  `}>
                    <div className={`w-[1.5px] h-4 rounded-full mx-[1px] transition-colors ${isActive ? 'bg-emerald-200' : 'bg-emerald-300/50'}`}></div>
                    <div className={`w-[1.5px] h-4 rounded-full mx-[1px] transition-colors ${isActive ? 'bg-emerald-200' : 'bg-emerald-300/50'}`}></div>
                  </div>
                </button>
              );
            })}

            {/* Horizontal Draggable Lines */}
            {rowCuts.slice(1, -1).map((cut, offset) => {
              const index = offset + 1;
              const isActive = activeCut?.axis === 'y' && activeCut.index === index;

              return (
                <button
                  key={`row-cut-${index}`}
                  type="button"
                  onPointerDown={(e) => {
                    setActiveCut({ axis: 'y', index });
                    onCutPointerDown(e);
                  }}
                  onPointerMove={(e) => onCutPointerMove('y', index, e)}
                  onPointerUp={(e) => {
                    setActiveCut(null);
                    onCutPointerEnd(e);
                  }}
                  onPointerCancel={() => setActiveCut(null)}
                  className="absolute left-0 right-0 z-20 h-8 -translate-y-1/2 cursor-row-resize touch-none group outline-none"
                  style={{ top: `${imageSize ? (cut / imageSize.height) * 100 : 0}%` }}
                >
                  <div className={`
                    my-auto w-full h-[3px] transition-all duration-300 shadow-[0_0_10px_rgba(16,185,129,0)]
                    ${isActive ? 'bg-emerald-500 scale-y-150 shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'bg-emerald-400/40 group-hover:bg-emerald-400'}
                  `}></div>
                  
                  {/* Glass Handle */}
                  <div className={`
                    absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-10 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center justify-center backdrop-blur-md
                    ${isActive ? 'bg-emerald-500 border-emerald-400 scale-110 shadow-xl' : 'bg-white/90 border-emerald-100 opacity-0 group-hover:opacity-100 group-hover:shadow-lg'}
                  `}>
                    <div className={`h-[1.5px] w-4 rounded-full my-[1px] transition-colors ${isActive ? 'bg-emerald-200' : 'bg-emerald-300/50'}`}></div>
                    <div className={`h-[1.5px] w-4 rounded-full my-[1px] transition-colors ${isActive ? 'bg-emerald-200' : 'bg-emerald-300/50'}`}></div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageCanvas;
