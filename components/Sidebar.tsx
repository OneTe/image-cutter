import React from 'react';
import { Layers, HelpCircle, Languages, LayoutGrid } from 'lucide-react';
import { Language, Translations } from '../types';

interface SidebarProps {
  texts: Translations;
  lang: Language;
  setLang: (lang: Language) => void;
  setShowHelp: (show: boolean) => void;
  onReset: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  texts,
  lang,
  setLang,
  setShowHelp,
  onReset,
}) => {
  return (
    <aside className="w-20 lg:w-64 bg-white border-r border-gray-100 flex flex-col items-center lg:items-stretch h-screen sticky top-0 z-40">
      {/* Logo */}
      <div className="p-6 flex items-center gap-3 cursor-pointer overflow-hidden whitespace-nowrap" onClick={onReset}>
        <div className="w-11 h-11 rounded-xl overflow-hidden shadow-lg shadow-emerald-100 shrink-0 border border-emerald-50">
          <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
        </div>
        <span className="font-bold text-xl text-gray-800 hidden lg:block tracking-tight">
          ImageCutter
        </span>
      </div>

      <nav className="flex-1 px-4 py-8 space-y-2">
        <button 
          onClick={onReset}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-50 text-emerald-600 font-semibold transition-all group"
        >
          <LayoutGrid size={20} className="shrink-0" />
          <span className="hidden lg:block">Dashboard</span>
        </button>
      </nav>

      <div className="p-4 space-y-4">
        {/* Help Button */}
        <button 
          onClick={() => setShowHelp(true)}
          className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all font-medium"
        >
          <HelpCircle size={20} className="shrink-0" />
          <span className="hidden lg:block">{texts.howToUse}</span>
        </button>

        {/* Language Switcher */}
        <div className="bg-gray-50 p-1.5 rounded-xl flex items-center">
          <button 
            onClick={() => setLang('en')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${lang === 'en' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <span className="hidden lg:inline">English</span>
            <span className="lg:hidden">EN</span>
          </button>
          <button 
            onClick={() => setLang('zh')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${lang === 'zh' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <span className="hidden lg:inline">中文</span>
            <span className="lg:hidden">ZH</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
