import React from 'react';
import { X, Upload, Grid, Scissors, Download, Sparkles } from 'lucide-react';
import { Translations } from '../types';
import Button from './Button';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  texts: Translations;
}

const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose, texts }) => {
  if (!isOpen) return null;

  const steps = [
    { icon: <Upload size={20} />, title: texts.step1, color: "bg-emerald-100 text-emerald-600" },
    { icon: <Grid size={20} />, title: texts.step2, color: "bg-blue-100 text-blue-600" },
    { icon: <Scissors size={20} />, title: texts.step3, color: "bg-teal-100 text-teal-600" },
    { icon: <Download size={20} />, title: texts.step4, color: "bg-emerald-500 text-white shadow-lg shadow-emerald-200" },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop with strong blur */}
      <div 
        className="absolute inset-0 bg-emerald-900/10 backdrop-blur-md transition-opacity" 
        onClick={onClose}
      />
      
      {/* Glassmorphism Modal */}
      <div className="relative bg-white/80 backdrop-blur-2xl rounded-[2.5rem] border border-white/80 shadow-2xl w-full max-w-lg overflow-hidden transform transition-all animate-in fade-in zoom-in duration-300">
        {/* Decorative corner glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-200/40 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blue-200/40 rounded-full blur-3xl pointer-events-none"></div>

        <div className="p-8 lg:p-10">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-500 p-2 rounded-xl shadow-lg shadow-emerald-200">
                <Sparkles size={18} className="text-white" />
              </div>
              <h3 className="text-2xl font-black text-gray-900 tracking-tight">{texts.howToUse}</h3>
            </div>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 p-2 rounded-full transition-all active:scale-95"
            >
              <X size={24} />
            </button>
          </div>

          <div className="space-y-6 relative">
            {/* Connecting line */}
            <div className="absolute left-6 top-8 bottom-8 w-px bg-gradient-to-b from-emerald-200 via-emerald-100 to-transparent"></div>

            {steps.map((step, index) => (
              <div key={index} className="flex items-start gap-5 relative group">
                <div className={`
                  w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 z-10
                  ${step.color}
                `}>
                  {step.icon}
                </div>
                <div className="pt-1.5 flex-1">
                    <span className="text-[10px] font-black text-emerald-600/50 uppercase tracking-[0.2em] mb-1 block">Phase 0{index + 1}</span>
                    <p className="text-gray-800 font-bold leading-snug lg:text-lg">{step.title}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <button 
              onClick={onClose}
              className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-bold shadow-xl shadow-emerald-100 hover:bg-emerald-600 transition-all active:scale-[0.98]"
            >
              {texts.gotIt}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;
