import React from 'react';
import { Layers, HelpCircle } from 'lucide-react';
import { Language, Translations } from '../types';

interface MainHeaderProps {
  texts: Translations;
  lang: Language;
  setLang: (lang: Language) => void;
  setShowHelp: (show: boolean) => void;
  onReset: () => void;
}

const MainHeader: React.FC<MainHeaderProps> = ({
  texts,
  lang,
  setLang,
  setShowHelp,
  onReset,
}) => {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm/50 backdrop-blur-md bg-white/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={onReset}>
          <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 p-2 rounded-lg shadow-sm">
            <Layers className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-700 hidden sm:block">
            {texts.title}
          </h1>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowHelp(true)}
            className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
            title={texts.howToUse}
          >
            <HelpCircle size={22} />
          </button>
          <div className="h-6 w-px bg-gray-200 mx-1"></div>
          <div className="flex bg-gray-100 p-1 rounded-lg">
            <button 
              onClick={() => setLang('en')}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${lang === 'en' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              EN
            </button>
            <button 
              onClick={() => setLang('zh')}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${lang === 'zh' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              中
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default MainHeader;
