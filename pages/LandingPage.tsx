
import React from 'react';

interface LandingPageProps {
  t: any;
  onStart: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ t, onStart }) => {
  return (
    <div className="max-w-5xl mx-auto text-center py-20 animate-fade-in relative">
      {/* Decorative Blur Spheres for Universe Look */}
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-indigo-600/20 rounded-full filter blur-[100px] -z-10 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/10 rounded-full filter blur-[120px] -z-10"></div>

      <div className="inline-block p-2 px-8 rounded-full bg-white/5 text-indigo-400 text-xs font-black uppercase tracking-[0.4em] mb-12 border border-white/10 shadow-2xl">
        {t.home.version}
      </div>
      
      <h1 className="text-7xl md:text-9xl font-black mb-10 tracking-tighter text-white leading-[0.9]">
        {t.home.title.split(' ').slice(0, -1).join(' ')} <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">{t.home.title.split(' ').pop()}</span>
      </h1>
      
      <p className="text-2xl text-slate-400 mb-16 max-w-3xl mx-auto leading-relaxed font-semibold opacity-80">
        {t.home.subtitle}
      </p>
      
      <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
        <button 
          onClick={onStart}
          className="group relative bg-indigo-600 text-white px-16 py-7 rounded-[2.5rem] text-2xl font-black shadow-[0_0_50px_rgba(79,70,229,0.4)] hover:bg-indigo-700 transition-all transform hover:-translate-y-2 active:scale-95 w-full sm:w-auto overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
          <span className="relative z-10">{t.home.start}</span>
        </button>
      </div>

      <div className="mt-40 grid grid-cols-1 md:grid-cols-3 gap-10 text-left">
        <FeatureCard 
          icon="🌌" 
          title={t.home.features.canvas.title} 
          desc={t.home.features.canvas.desc}
        />
        <FeatureCard 
          icon="🧬" 
          title={t.home.features.core.title} 
          desc={t.home.features.core.desc}
        />
        <FeatureCard 
          icon="🌟" 
          title={t.home.features.map.title} 
          desc={t.home.features.map.desc}
        />
      </div>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: string; title: string; desc: string }> = ({ icon, title, desc }) => (
  <div className="p-12 rounded-[3.5rem] glass border border-white/5 hover:border-white/20 transition-all group hover:bg-white/5">
    <div className="text-6xl mb-8 transform group-hover:scale-110 transition-transform filter drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">{icon}</div>
    <h3 className="text-3xl font-black mb-5 text-white tracking-tight">{title}</h3>
    <p className="text-slate-400 leading-relaxed font-bold text-lg">{desc}</p>
  </div>
);

export default LandingPage;
