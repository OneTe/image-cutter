import React from 'react';
import { HelpCircle, Grid, Scissors, Download, ArrowRight, Zap, ShieldCheck, Sparkles } from 'lucide-react';
import ImageUploader from './ImageUploader';
import { Translations } from '../types';

interface LandingViewProps {
  texts: Translations;
  setShowHelp: (show: boolean) => void;
  onImagesSelected: (files: File[]) => void;
}

const LandingView: React.FC<LandingViewProps> = ({
  texts,
  setShowHelp,
  onImagesSelected,
}) => {
  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center p-6 lg:p-12 relative overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50/30 to-blue-50/50 -z-10"></div>
      
      {/* Animated blobs for depth */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-emerald-200/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-blue-200/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        {/* Left Side: Text Content */}
        <div className="space-y-8 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-100/50 rounded-full border border-emerald-100 text-emerald-700 text-xs font-bold uppercase tracking-wider">
            <Sparkles size={14} />
            <span>Modern Image Processing</span>
          </div>
          
          <div className="space-y-4">
            <h1 className="text-5xl lg:text-7xl font-black text-gray-900 leading-tight">
              {texts.heroTitle.split(' ').slice(0, -1).join(' ')} <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-600">
                {texts.heroTitle.split(' ').pop()}
              </span>
            </h1>
            <p className="text-lg lg:text-xl text-gray-500 max-w-lg leading-relaxed font-medium">
              {texts.heroSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-6">
            <button 
              onClick={() => document.querySelector('input[type="file"]')?.dispatchEvent(new MouseEvent('click'))}
              className="px-8 py-4 bg-emerald-500 text-white rounded-2xl font-bold shadow-xl shadow-emerald-200 hover:bg-emerald-600 hover:shadow-emerald-300 transition-all flex items-center gap-2 group active:scale-95"
            >
              Get Started <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => setShowHelp(true)}
              className="text-gray-500 font-semibold hover:text-emerald-600 transition-colors flex items-center gap-2"
            >
              <HelpCircle size={20} />
              {texts.howToUse}
            </button>
          </div>
        </div>

        {/* Right Side: Upload Area with Glassmorphism */}
        <div className="relative group">
           {/* Decorative Border Glow */}
           <div className="absolute -inset-1 bg-gradient-to-r from-emerald-400 to-blue-400 rounded-[2.5rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
           
           <div className="relative bg-white/65 backdrop-blur-2xl p-4 rounded-[2.5rem] border border-white/80 shadow-2xl shadow-emerald-900/5 overflow-hidden">
              <ImageUploader onImagesSelected={onImagesSelected} texts={texts} />
           </div>
           
           {/* Floating elements for visual interest */}
           <div className="absolute -top-6 -right-6 bg-white p-4 rounded-2xl shadow-lg border border-gray-100 animate-bounce transition-all duration-1000" style={{ animationDuration: '3s' }}>
              <Zap className="text-amber-400" />
           </div>
           <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-lg border border-gray-100 animate-bounce transition-all duration-1000" style={{ animationDuration: '4s', animationDelay: '1s' }}>
              <ShieldCheck className="text-emerald-500" />
           </div>
        </div>
      </div>

      {/* Bottom Features Bar: Horizontal Layout */}
      <div className="mt-20 lg:mt-32 w-full max-w-6xl mx-auto">
        <div className="bg-white/40 backdrop-blur-md rounded-3xl p-8 border border-white/60 shadow-xl shadow-emerald-900/5 grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          <div className="flex items-start gap-4 p-2">
            <div className="bg-emerald-100 text-emerald-600 p-3 rounded-2xl">
              <Grid size={24} />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-gray-800">{texts.customGrid}</h3>
              <p className="text-sm text-gray-500 leading-snug">{texts.customGridDesc}</p>
            </div>
          </div>
          
          <div className="flex items-start gap-4 p-2 border-y md:border-y-0 md:border-x border-gray-100/50">
            <div className="bg-blue-100 text-blue-600 p-3 rounded-2xl">
              <Scissors size={24} />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-gray-800">{texts.smartTrimming}</h3>
              <p className="text-sm text-gray-500 leading-snug">{texts.smartTrimmingDesc}</p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-2">
            <div className="bg-teal-100 text-teal-600 p-3 rounded-2xl">
              <Download size={24} />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-gray-800">{texts.instantZip}</h3>
              <p className="text-sm text-gray-500 leading-snug">{texts.instantZipDesc}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingView;
