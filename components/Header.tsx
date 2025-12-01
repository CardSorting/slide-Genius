import React from 'react';
import { Presentation, Sparkles } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-2">
        <div className="bg-indigo-600 p-2 rounded-lg text-white">
          <Presentation className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            SlideGenius <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 text-xs font-medium uppercase tracking-wider border border-indigo-100">Beta</span>
          </h1>
          <p className="text-xs text-slate-500">Personal Tool by William Cruz</p>
        </div>
      </div>
      
      <div className="hidden md:flex items-center gap-2 text-sm text-slate-500">
        <Sparkles className="w-4 h-4 text-amber-500" />
        <span>Powered by Gemini 2.5 Flash</span>
      </div>
    </header>
  );
};

export default Header;