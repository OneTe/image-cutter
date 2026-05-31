import React from 'react';
import { Github, Heart } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="py-12 text-center">
      <div className="flex flex-col items-center gap-4">
        <p className="text-gray-400 text-xs font-bold uppercase tracking-[0.2em] flex items-center gap-2">
          Made with <Heart size={12} className="text-emerald-400 fill-emerald-400" /> by vincent
        </p>
        <div className="flex items-center gap-6">
          <a 
            href="https://github.com/OneTe/iamge-cutter"
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-gray-400 hover:text-emerald-500 transition-colors flex items-center gap-2 text-sm font-bold"
          >
            <Github size={18} />
            <span>GitHub</span>
          </a>
          <span className="text-gray-200">|</span>
          <span className="text-gray-400 text-sm font-medium italic">
            &copy; {new Date().getFullYear()} ImageCutter
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
