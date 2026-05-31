import React from 'react';
import { Settings2, X, ClipboardCheck, Save, Scissors, Image as ImageIcon, Film, Download, FolderDown, Grid as GridIcon, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import PresetInput from './PresetInput';
import Button from './Button';
import Toggle from './Toggle';
import { SliceConfig, SavedCropConfig, Translations } from '../types';

interface SettingsSidebarProps {
  config: SliceConfig;
  setConfig: React.Dispatch<React.SetStateAction<SliceConfig>>;
  savedCropConfig: SavedCropConfig | null;
  handleSaveCropConfig: () => void;
  handleApplyCropConfig: () => void;
  handleReset: () => void;
  handleDownload: () => void;
  handleGroupedDownload: () => void;
  handleGifDownload: () => void;
  gifDelayText: string;
  handleGifDelayChange: (value: string) => void;
  handleGifDelayBlur: () => void;
  gifMaxSizeText: string;
  handleGifMaxSizeChange: (value: string) => void;
  handleGifMaxSizeBlur: () => void;
  isProcessing: boolean;
  uploadedImagesCount: number;
  cropRectsCount: number;
  texts: Translations;
}

const SettingsSidebar: React.FC<SettingsSidebarProps> = ({
  config,
  setConfig,
  savedCropConfig,
  handleSaveCropConfig,
  handleApplyCropConfig,
  handleReset,
  handleDownload,
  handleGroupedDownload,
  handleGifDownload,
  gifDelayText,
  handleGifDelayChange,
  handleGifDelayBlur,
  gifMaxSizeText,
  handleGifMaxSizeChange,
  handleGifMaxSizeBlur,
  isProcessing,
  uploadedImagesCount,
  cropRectsCount,
  texts,
}) => {
  const [showGifOptions, setShowGifOptions] = React.useState(uploadedImagesCount > 1);

  React.useEffect(() => {
    if (uploadedImagesCount > 1) setShowGifOptions(true);
  }, [uploadedImagesCount]);

  return (
    <div className="flex flex-col h-full bg-white/60 backdrop-blur-xl rounded-[2.5rem] border border-white/80 shadow-2xl shadow-emerald-900/5 overflow-hidden transition-all hover:shadow-emerald-900/10">
      {/* Sidebar Header */}
      <div className="p-6 border-b border-gray-100/50 flex items-center justify-between bg-white/40 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-500 p-2 rounded-xl shadow-lg shadow-emerald-100">
            <Settings2 size={18} className="text-white" />
          </div>
          <h3 className="font-black text-gray-800 text-lg tracking-tight">
            {texts.settings}
          </h3>
        </div>
        <button 
          onClick={handleReset} 
          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all active:scale-90"
          title={texts.reset}
        >
          <X size={20} />
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
        {/* Section: Grid Layout */}
        <section className="space-y-5">
          <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600/40 uppercase tracking-[0.2em]">
            <GridIcon size={12} />
            {texts.customGrid}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <PresetInput 
              label={texts.cols}
              value={config.cols}
              onChange={(val) => setConfig({ ...config, cols: val })}
              presets={[2, 3, 4, 6]}
            />
            <PresetInput 
              label={texts.rows}
              value={config.rows}
              onChange={(val) => setConfig({ ...config, rows: val })}
              presets={[2, 3, 4, 5]}
            />
          </div>

          <div className="bg-emerald-50/30 p-5 rounded-3xl border border-emerald-100/50 space-y-4 relative overflow-hidden group">
             <div className="absolute -right-4 -top-4 w-16 h-16 bg-emerald-100/20 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition-transform duration-700"></div>
             <p className="text-[10px] font-black text-emerald-600/60 uppercase tracking-widest leading-none flex items-center gap-2">
                <Sparkles size={10} />
                {texts.savedCropConfig}
             </p>
             <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleSaveCropConfig}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 bg-white border border-emerald-100 rounded-2xl text-[11px] font-black text-emerald-600 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all active:scale-95"
                >
                  <Save size={14} />
                  {texts.saveConfig}
                </button>
                <button
                  onClick={handleApplyCropConfig}
                  disabled={!savedCropConfig}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 bg-emerald-500 border border-emerald-400 rounded-2xl text-[11px] font-black text-white shadow-lg shadow-emerald-100 hover:bg-emerald-600 disabled:opacity-30 disabled:shadow-none transition-all active:scale-95"
                >
                  <ClipboardCheck size={14} />
                  {texts.applyConfig}
                </button>
             </div>
          </div>
        </section>

        {/* Section: Trimming */}
        <section className="space-y-5">
          <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600/40 uppercase tracking-[0.2em]">
            <Scissors size={12} />
            {texts.trimSettings}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest px-1">{texts.trimX}</label>
              <div className="relative group">
                <input
                  type="number"
                  min="0"
                  value={config.trimX}
                  onChange={(e) => setConfig({ ...config, trimX: Math.max(0, parseInt(e.target.value) || 0) })}
                  className="w-full pl-4 pr-10 py-3 bg-white/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all outline-none text-sm font-bold text-gray-700 shadow-sm group-hover:shadow-md"
                />
                <span className="absolute right-4 top-3.5 text-[9px] font-black text-gray-300 group-hover:text-emerald-400 transition-colors">PX</span>
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest px-1">{texts.trimY}</label>
              <div className="relative group">
                <input
                  type="number"
                  min="0"
                  value={config.trimY}
                  onChange={(e) => setConfig({ ...config, trimY: Math.max(0, parseInt(e.target.value) || 0) })}
                  className="w-full pl-4 pr-10 py-3 bg-white/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all outline-none text-sm font-bold text-gray-700 shadow-sm group-hover:shadow-md"
                />
                <span className="absolute right-4 top-3.5 text-[9px] font-black text-gray-300 group-hover:text-emerald-400 transition-colors">PX</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section: Output */}
        <section className="space-y-5">
          <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600/40 uppercase tracking-[0.2em]">
            <ImageIcon size={12} />
            {texts.outputSize}
          </div>
          
          <div className="space-y-4 bg-gray-50/50 p-5 rounded-[2rem] border border-gray-100/50">
            <Toggle 
              label={texts.fixedOutput}
              enabled={config.fixedOutput}
              onChange={(val) => setConfig({ ...config, fixedOutput: val })}
            />
            <Toggle 
              label={texts.removeWhiteBackground}
              enabled={config.removeWhiteBackground}
              disabled={config.format !== 'png'}
              onChange={(val) => setConfig({ ...config, removeWhiteBackground: val })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest px-1">{texts.width}</label>
              <div className="relative group">
                <input
                  type="number"
                  min="1"
                  value={config.outputWidth}
                  disabled={!config.fixedOutput}
                  onChange={(e) => setConfig({ ...config, outputWidth: Math.max(1, parseInt(e.target.value) || 1) })}
                  className="w-full pl-4 pr-10 py-3 bg-white/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all outline-none text-sm font-bold text-gray-700 shadow-sm disabled:opacity-30 disabled:group-hover:shadow-none"
                />
                <span className="absolute right-4 top-3.5 text-[9px] font-black text-gray-300">PX</span>
              </div>
            </div>
            <div className="space-y-2">
              <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest px-1">{texts.height}</label>
              <div className="relative group">
                <input
                  type="number"
                  min="1"
                  value={config.outputHeight}
                  disabled={!config.fixedOutput}
                  onChange={(e) => setConfig({ ...config, outputHeight: Math.max(1, parseInt(e.target.value) || 1) })}
                  className="w-full pl-4 pr-10 py-3 bg-white/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all outline-none text-sm font-bold text-gray-700 shadow-sm disabled:opacity-30 disabled:group-hover:shadow-none"
                />
                <span className="absolute right-4 top-3.5 text-[9px] font-black text-gray-300">PX</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest px-1">{texts.format}</label>
            <div className="grid grid-cols-2 gap-2 p-1.5 bg-gray-100/50 rounded-2xl border border-gray-100">
              <button
                onClick={() => setConfig({ ...config, format: 'png' })}
                className={`py-2.5 rounded-xl text-xs font-black transition-all duration-300 ${
                  config.format === 'png'
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-100'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                PNG
              </button>
              <button
                onClick={() => setConfig({ ...config, format: 'jpg', removeWhiteBackground: false })}
                className={`py-2.5 rounded-xl text-xs font-black transition-all duration-300 ${
                  config.format === 'jpg'
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-100'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                JPG
              </button>
            </div>
          </div>
        </section>

        {/* Section: GIF (Collapsible) */}
        {uploadedImagesCount > 1 && (
          <section className="space-y-5">
            <button 
              onClick={() => setShowGifOptions(!showGifOptions)}
              className="flex items-center justify-between w-full text-[10px] font-black text-emerald-600/40 uppercase tracking-[0.2em] hover:text-emerald-600/60 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Film size={12} />
                {texts.gifSettings}
              </div>
              {showGifOptions ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            
            {showGifOptions && (
              <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-top-4 duration-300">
                <div className="space-y-2">
                  <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest px-1">{texts.gifDelay}</label>
                  <div className="relative group">
                    <input
                      type="number"
                      min="20"
                      value={gifDelayText}
                      onChange={(e) => handleGifDelayChange(e.target.value)}
                      onBlur={handleGifDelayBlur}
                      className="w-full pl-4 pr-10 py-3 bg-white/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all outline-none text-sm font-bold text-gray-700 shadow-sm"
                    />
                    <span className="absolute right-4 top-3.5 text-[9px] font-black text-gray-300">MS</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest px-1">{texts.gifMaxSize}</label>
                  <div className="relative group">
                    <input
                      type="number"
                      min="1"
                      value={gifMaxSizeText}
                      onChange={(e) => handleGifMaxSizeChange(e.target.value)}
                      onBlur={handleGifMaxSizeBlur}
                      className="w-full pl-4 pr-10 py-3 bg-white/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all outline-none text-sm font-bold text-gray-700 shadow-sm"
                    />
                    <span className="absolute right-4 top-3.5 text-[9px] font-black text-gray-300">KB</span>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Sticky Footer Actions */}
      <div className="p-6 bg-white/40 backdrop-blur-md border-t border-gray-100/50 space-y-4">
        <button 
          onClick={handleDownload} 
          disabled={cropRectsCount === 0 || isProcessing}
          className="w-full h-14 bg-emerald-500 text-white rounded-2xl font-black text-base shadow-xl shadow-emerald-200 hover:bg-emerald-600 disabled:opacity-30 disabled:shadow-none transition-all active:scale-[0.98] flex items-center justify-center gap-3 group"
        >
           <Download size={20} className="group-hover:-translate-y-0.5 transition-transform" />
           {texts.downloadAll}
        </button>
        
        {uploadedImagesCount > 1 && (
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleGroupedDownload}
              disabled={cropRectsCount === 0 || isProcessing}
              className="h-12 bg-white/80 border border-emerald-100 rounded-2xl text-[11px] font-black text-emerald-600 shadow-sm hover:shadow-md hover:border-emerald-200 disabled:opacity-30 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
               <FolderDown size={16} />
               {texts.groupedExport}
            </button>
            <button
              onClick={handleGifDownload}
              disabled={cropRectsCount === 0 || isProcessing}
              className="h-12 bg-white/80 border border-emerald-100 rounded-2xl text-[11px] font-black text-emerald-600 shadow-sm hover:shadow-md hover:border-emerald-200 disabled:opacity-30 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
               <Film size={16} />
               {texts.exportGifs}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsSidebar;
