
import React, { useState, useEffect, useRef } from 'react';
import { VisionBoard, BoardPiece, Language } from '../types';
import { aiService } from '../lib/ai';

interface BuilderPageProps {
  t: any;
  board: VisionBoard;
  updateBoard: (board: VisionBoard) => void;
  addPiece: (piece: BoardPiece) => void;
  removePiece: (id: string) => void;
  updatePiece: (id: string, updates: Partial<BoardPiece>) => void;
  onContinue: () => void;
  incrementUsage: (type: 'gemini' | 'pexels') => void;
  lang: Language;
}

const MAX_PIECES = 10;
const PLACEHOLDER_IMG = "https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1200&auto=format&fit=crop";

const CATEGORY_ICONS: Record<string, string> = {
  health: '💪',
  career: '💼',
  relationships: '❤️',
  travel: '✈️',
  wealth: '💰',
  growth: '🧠',
};

const BuilderPage: React.FC<BuilderPageProps> = ({ t, board, updateBoard, addPiece, removePiece, updatePiece, onContinue, incrementUsage, lang }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ text: string; type: 'success' | 'warning' } | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const showNotification = (text: string, type: 'success' | 'warning' = 'success') => {
    setNotification({ text, type });
  };

  const getHybridImage = async (query: string): Promise<string> => {
    try {
      if (process.env.API_KEY) {
        setStatusMessage(t.builder.status.generating);
        incrementUsage('gemini');
        
        const response = await aiService.generateWithRetry({
          model: 'gemini-2.5-flash-image',
          contents: { parts: [{ text: `Professional high-quality vision board image for: ${query}. Cinematic lighting, aesthetic, 4k, no typography.` }] },
          config: { imageConfig: { aspectRatio: "1:1" } }
        });
        
        const part = response.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData);
        if (part?.inlineData?.data) return `data:image/png;base64,${part.inlineData.data}`;
      }
    } catch (err) {
      console.error("AI Image Generation Error", err);
    }
    return PLACEHOLDER_IMG;
  };

  const handleAction = async (query: string, label: string) => {
    if (board.pieces.length >= MAX_PIECES || isProcessing) return;
    setIsProcessing(true);
    try {
      const imageUrl = await getHybridImage(query);
      addPiece({ 
        id: Math.random().toString(36).substr(2, 9), 
        imageUrl, 
        keyword: label, 
        category: 'goal', 
        size: 'md', 
        x: 0, 
        y: 0 
      });
    } catch (error) {
      showNotification(t.builder.status.error, 'warning');
    } finally {
      setIsProcessing(false);
      setStatusMessage(null);
    }
  };

  const handleExport = async () => {
    const htmlToImage = (window as any).htmlToImage;
    if (!boardRef.current || !htmlToImage) return;
    showNotification(lang === 'tr' ? '🖼️ JPEG Hazırlanıyor...' : '🖼️ Exporting JPEG...', 'success');
    try {
      const dataUrl = await htmlToImage.toJpeg(boardRef.current, { 
        quality: 0.95, 
        pixelRatio: 2, 
        backgroundColor: '#0f172a' 
      });
      const link = document.createElement('a');
      link.download = `VisionBoard-${Date.now()}.jpeg`;
      link.href = dataUrl;
      link.click();
    } catch (error) { 
      showNotification('Export Error', 'warning'); 
    }
  };

  // PROFESSIONAL PROPORTIONAL SCALING
  const getSizeClasses = (size: 'sm' | 'md' | 'lg') => {
    switch (size) {
      case 'sm': return 'col-span-2 row-span-2 scale-75 opacity-90';
      case 'md': return 'col-span-3 row-span-3';
      case 'lg': return 'col-span-4 row-span-4';
      default: return 'col-span-3 row-span-3';
    }
  };

  return (
    <div className="max-w-[1800px] mx-auto animate-fade-in flex flex-col xl:flex-row gap-8 p-4 xl:p-8 min-h-screen">
      <div className="xl:w-80 shrink-0 space-y-6 order-2 xl:order-1 flex flex-col xl:sticky xl:top-24 xl:h-[calc(100vh-160px)]">
        <div className="glass rounded-[2rem] p-6 shadow-2xl border border-white/5">
          <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4">{t.builder.timeline}</label>
          <div className="grid grid-cols-2 gap-3">
            {[3, 6, 12, 24].map(m => (
              <button key={m} onClick={() => updateBoard({...board, timelineMonths: m})}
                disabled={isProcessing}
                className={`py-3 text-[10px] font-black rounded-xl border transition-all ${board.timelineMonths === m ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
              >{m}M</button>
            ))}
          </div>
        </div>
        <div className="glass rounded-[2rem] p-6 shadow-2xl border border-white/5 flex flex-col flex-grow">
          <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-6">{t.builder.searchImages}</label>
          <form onSubmit={(e) => { e.preventDefault(); handleAction(searchQuery, searchQuery); setSearchQuery(''); }} className="space-y-4">
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} 
              placeholder={t.builder.searchPlaceholder} disabled={isProcessing}
              className="w-full px-5 py-4 rounded-xl text-xs font-bold" />
            <button type="submit" disabled={isProcessing || !searchQuery.trim()} 
              className={`w-full py-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${isProcessing ? 'bg-indigo-900 text-indigo-400' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl shadow-indigo-500/20 active:scale-95'}`}>
              {isProcessing ? t.common.loading : (lang === 'tr' ? 'Vizyona Ekle' : 'Add to Vision')}
            </button>
            {statusMessage && <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest animate-pulse text-center mt-4">{statusMessage}</p>}
          </form>
        </div>
        <button onClick={onContinue} disabled={board.pieces.length === 0 || isProcessing} className="w-full py-6 bg-indigo-600 text-white font-black rounded-[2.5rem] shadow-2xl text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-20">{t.builder.toAssessment} →</button>
      </div>

      <div className="flex-grow flex flex-col space-y-8 order-1 xl:order-2">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 px-4">
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-10 bg-indigo-500 rounded-full animate-pulse shadow-lg"></div>
            <div>
              <h2 className="text-4xl font-black text-white tracking-tighter uppercase leading-none">{t.builder.title}</h2>
              <p className="text-indigo-400 font-bold text-[9px] uppercase tracking-widest mt-1 opacity-60">{t.builder.subtitle}</p>
            </div>
          </div>
          <button onClick={handleExport} disabled={isProcessing || board.pieces.length === 0} className="px-8 py-3 glass-light text-white font-black rounded-full border border-white/20 text-[10px] uppercase tracking-widest shadow-2xl hover:bg-white/10 transition-all active:scale-95">
            📥 {t.builder.exportVision}
          </button>
        </div>

        <div className="flex flex-wrap justify-between items-center gap-3 px-8 py-6 bg-white/[0.03] backdrop-blur-3xl rounded-[3rem] border border-white/5 shadow-inner">
          {Object.keys(CATEGORY_ICONS).map((key) => (
            <button key={key} disabled={isProcessing || board.pieces.length >= MAX_PIECES}
              onClick={() => handleAction(t.builder.categories[key], t.builder.categories[key])} 
              className="group flex flex-col items-center justify-center w-24 h-24 md:w-28 md:h-28 cloud-shape glass-light hover:bg-indigo-600/30 transition-all shadow-xl active:scale-95 disabled:opacity-20">
              <span className="text-3xl mb-1 transition-transform group-hover:scale-125">{CATEGORY_ICONS[key]}</span>
              <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest text-center px-2 group-hover:text-white">{t.builder.categories[key]}</span>
            </button>
          ))}
        </div>

        <div ref={boardRef} className="grid-bg bg-[#0f172a] border-[16px] border-white/[0.05] rounded-[4rem] p-8 xl:p-12 min-h-[600px] h-auto relative shadow-2xl transition-all duration-700 overflow-hidden flex flex-col">
          {board.pieces.length === 0 ? (
            <div className="flex-grow flex flex-col items-center justify-center py-20 opacity-20">
              <span className="text-[12rem] animate-pulse leading-none">🌌</span>
              <p className="text-xs font-black text-slate-500 uppercase tracking-[0.4em] mt-8 text-center">{t.builder.emptyState}</p>
            </div>
          ) : (
            <div className="grid grid-cols-6 md:grid-cols-12 auto-rows-auto gap-4 md:gap-6">
              {board.pieces.map((piece) => (
                <div key={piece.id} className={`group relative rounded-[2rem] md:rounded-[3rem] overflow-hidden bg-slate-900 shadow-2xl border-4 border-white/10 puzzle-piece puzzle-clip aspect-square ${getSizeClasses(piece.size)} transform hover:scale-[1.05] hover:z-50 transition-all duration-500`}>
                  <img src={piece.imageUrl} alt={piece.keyword} crossOrigin="anonymous" className="w-full h-full object-cover group-hover:scale-110 transition-all duration-1000 brightness-90 group-hover:brightness-110" />
                  
                  {/* Keyword Hint Overlay */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none flex items-center justify-center p-4">
                    <span className="text-white font-black text-xs md:text-sm uppercase tracking-widest text-center opacity-60 drop-shadow-lg">{piece.keyword}</span>
                  </div>

                  {/* Puzzle Controls */}
                  <div className="absolute inset-0 bg-indigo-950/80 backdrop-blur-[12px] opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col items-center justify-center p-4">
                    <p className="text-indigo-300 text-[10px] font-black uppercase tracking-widest mb-6">{t.builder.importance}</p>
                    <div className="flex gap-2 mb-8 scale-90">
                      {(['sm', 'md', 'lg'] as const).map(s => (
                        <button key={s} onClick={() => updatePiece(piece.id, { size: s })} 
                          className={`w-10 h-10 md:w-12 md:h-12 rounded-xl font-black text-[10px] transition-all border-2 ${piece.size === s ? 'bg-white border-white text-indigo-600 shadow-xl' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'}`}>
                          {s.toUpperCase()}
                        </button>
                      ))}
                    </div>
                    <button onClick={() => removePiece(piece.id)} className="bg-rose-500/90 text-white px-6 py-2 rounded-full text-[9px] font-black tracking-widest uppercase shadow-xl hover:bg-rose-600 transition-all active:scale-95">Remove</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {notification && (
        <div className={`fixed bottom-12 right-12 ${notification.type === 'warning' ? 'bg-rose-600' : 'bg-indigo-600'} text-white px-10 py-5 rounded-[2.5rem] shadow-2xl z-[200] animate-slide-up border-4 border-white/10 backdrop-blur-3xl`}>
          <span className="font-black text-xs uppercase tracking-widest">{notification.text}</span>
        </div>
      )}
    </div>
  );
};

export default BuilderPage;
