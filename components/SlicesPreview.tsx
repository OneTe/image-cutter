import React from 'react';
import { Image as ImageIcon, RefreshCw, Download, Layers } from 'lucide-react';
import { SlicedImage, SliceConfig, Translations } from '../types';

interface SlicesPreviewProps {
  slicedImages: SlicedImage[];
  isProcessing: boolean;
  config: SliceConfig;
  texts: Translations;
}

const SlicesPreview: React.FC<SlicesPreviewProps> = ({
  slicedImages,
  isProcessing,
  config,
  texts,
}) => {
  const checkerboardStyle: React.CSSProperties = {
    backgroundColor: '#ffffff',
    backgroundImage:
      'linear-gradient(45deg, #f1f5f9 25%, transparent 25%), linear-gradient(-45deg, #f1f5f9 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f1f5f9 75%), linear-gradient(-45deg, transparent 75%, #f1f5f9 75%)',
    backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0',
    backgroundSize: '16px 16px',
  };

  return (
    <div className="bg-white/60 backdrop-blur-xl rounded-[2.5rem] border border-white/80 shadow-xl shadow-emerald-900/5 p-6 lg:p-8 flex flex-col h-full min-h-[400px] max-h-[600px] overflow-hidden">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-emerald-100 shrink-0 border border-emerald-50 bg-white p-0.5">
            <img src="/logo.png" alt="Logo" className="w-full h-full object-cover rounded-lg" />
          </div>
          <h3 className="font-black text-gray-800 text-xl tracking-tight">
            {texts.generated} 
          </h3>
          {slicedImages.length > 0 && (
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest border border-emerald-100">
              {slicedImages.length} Slices
            </span>
          )}
        </div>
        
        {slicedImages.length > 0 && (
          <div className="hidden sm:block text-[10px] font-black text-emerald-600/60 uppercase tracking-[0.15em] bg-emerald-50/50 px-3 py-1.5 rounded-xl border border-emerald-100/50 backdrop-blur-sm">
            {config.format} • {Math.round(slicedImages[0].blob.size / 1024)} KB AVG
          </div>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {isProcessing ? (
          <div className="flex flex-col items-center justify-center py-20 text-emerald-400 bg-emerald-50/20 rounded-3xl border border-dashed border-emerald-200 animate-pulse">
            <RefreshCw className="animate-spin mb-3 text-emerald-500" size={32} />
            <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-600">{texts.processing}</p>
          </div>
        ) : slicedImages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-300 bg-gray-50/30 rounded-3xl border border-dashed border-gray-200">
            <Layers size={40} className="mb-3 opacity-20" />
            <p className="text-sm font-bold italic tracking-wide text-gray-400">Ready for processing...</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 pb-4">
            {slicedImages.map((img) => (
              <div
                key={img.id}
                className="aspect-square rounded-2xl overflow-hidden border border-gray-100 relative group shadow-sm hover:shadow-emerald-200 hover:border-emerald-200 transition-all duration-500 transform hover:-translate-y-1 bg-white"
              >
                <div className="w-full h-full p-2" style={checkerboardStyle}>
                  <img src={img.url} alt={`Slice ${img.id}`} className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-110" />
                </div>
                
                {/* Overlay on Hover */}
                <div className="absolute inset-0 bg-emerald-900/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                   <a 
                    href={img.url} 
                    download={img.fileName} 
                    className="text-white bg-emerald-500 p-3 rounded-2xl hover:bg-emerald-600 hover:scale-110 transition-all active:scale-95 shadow-xl border border-emerald-400" 
                    title="Download"
                   >
                      <Download size={20} />
                   </a>
                </div>
                
                {/* Index badge */}
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-white/90 border border-emerald-50 text-[9px] font-black text-emerald-600 backdrop-blur-sm shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                   #{img.id.toString().padStart(2, '0')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SlicesPreview;
