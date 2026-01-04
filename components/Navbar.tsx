
import React from 'react';
import { Language, ApiUsage } from '../types';
import { translations } from '../translations';

interface NavbarProps {
  lang: Language;
  setLang: (lang: Language) => void;
  currentPage: string;
  setCurrentPage: (page: any) => void;
  apiUsage: ApiUsage;
}

const Navbar: React.FC<NavbarProps> = ({ lang, setLang, currentPage, setCurrentPage, apiUsage }) => {
  const t = translations[lang];

  return (
    <nav className="sticky top-0 z-50 glass shadow-sm px-6 py-4 flex items-center justify-between border-b border-white/10">
      <div 
        className="flex items-center gap-3 cursor-pointer group"
        onClick={() => setCurrentPage('home')}
      >
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl group-hover:rotate-[360deg] transition-transform duration-700 shadow-lg shadow-indigo-500/20">
          🎯
        </div>
        <div>
          <h1 className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400 leading-none">
            NeuroVisionBoard
          </h1>
          <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{t.nav.slogan}</p>
        </div>
      </div>

      <div className="hidden md:flex items-center gap-8">
        {['builder', 'assessment', 'plan'].map((page) => (
          <button 
            key={page}
            onClick={() => setCurrentPage(page as any)}
            className={`text-sm transition-all hover:text-white ${currentPage === page ? 'text-indigo-400 font-bold border-b-2 border-indigo-400 pb-1' : 'text-slate-400 font-medium'}`}
          >
            {t.nav[page as keyof typeof t.nav]}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
          <button 
            onClick={() => setLang('tr')}
            className={`px-3 py-1 rounded-lg text-xs transition-all ${lang === 'tr' ? 'bg-white/10 shadow-sm text-indigo-400 font-bold' : 'text-slate-500 hover:text-slate-300'}`}
          >
            TR
          </button>
          <button 
            onClick={() => setLang('en')}
            className={`px-3 py-1 rounded-lg text-xs transition-all ${lang === 'en' ? 'bg-white/10 shadow-sm text-indigo-400 font-bold' : 'text-slate-500 hover:text-slate-300'}`}
          >
            EN
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
