
import React, { useState, useEffect } from 'react';
import { translations } from './translations';
import { AppState, Language, VisionBoard, AssessmentData, ActionPlan, BoardPiece } from './types';
import LandingPage from './pages/LandingPage';
import BuilderPage from './pages/BuilderPage';
import AssessmentPage from './pages/AssessmentPage';
import PlanPage from './pages/PlanPage';
import Navbar from './components/Navbar';
import { StorageManager } from './lib/storage';

const STORAGE_KEY = 'neurovisionboard_v4_meta';

const initialState: AppState = {
  language: 'en',
  currentBoard: {
    id: 'default',
    title: '',
    timelineMonths: 12,
    pieces: [],
  },
  assessment: {
    responses: {},
  },
  actionPlan: {
    milestones: [],
  },
  apiUsage: {
    gemini: { count: 0, lastReset: new Date().toISOString() },
    pexels: { count: 0, lastReset: new Date().toISOString() },
  },
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(initialState);
  const [currentPage, setCurrentPage] = useState<'home' | 'builder' | 'assessment' | 'plan'>('home');
  const [isHydrated, setIsHydrated] = useState(false);

  // HYDRATION: Restore metadata and large images
  useEffect(() => {
    const hydrate = async () => {
      try {
        const savedMeta = localStorage.getItem(STORAGE_KEY);
        if (savedMeta) {
          const parsed = JSON.parse(savedMeta);
          
          // Restore images from IndexedDB
          const piecesWithImages = await Promise.all(
            parsed.currentBoard.pieces.map(async (p: BoardPiece) => {
              const base64 = await StorageManager.getImage(p.id);
              return base64 ? { ...p, imageUrl: base64 } : p;
            })
          );

          setState({
            ...parsed,
            currentBoard: { ...parsed.currentBoard, pieces: piecesWithImages }
          });
        }
      } catch (e) {
        console.warn("Storage Hydration Error");
      } finally {
        setIsHydrated(true);
      }
    };
    hydrate();
  }, []);

  // SAVE: Store metadata in LS, heavy images in IndexedDB
  useEffect(() => {
    if (!isHydrated) return;

    const persist = async () => {
      try {
        // Save images to IndexedDB first
        await Promise.all(
          state.currentBoard.pieces.map(p => StorageManager.saveImage(p.id, p.imageUrl))
        );

        // Save metadata to LocalStorage (without base64 if possible, but keep simple for now)
        // Senior optimization: replace base64 with placeholders in LS to save space
        const metaOnly = JSON.parse(JSON.stringify(state));
        metaOnly.currentBoard.pieces = metaOnly.currentBoard.pieces.map((p: any) => ({
          ...p, imageUrl: p.imageUrl.startsWith('data:') ? 'PERSISTED_IN_INDEXEDDB' : p.imageUrl
        }));

        localStorage.setItem(STORAGE_KEY, JSON.stringify(metaOnly));
      } catch (e) {
        console.error("Critical Persist Error", e);
      }
    };
    persist();
  }, [state, isHydrated]);

  const setLanguage = (lang: Language) => setState(prev => ({ ...prev, language: lang }));
  const updateBoard = (board: VisionBoard) => setState(prev => ({ ...prev, currentBoard: board }));
  
  const addPieceToBoard = (piece: BoardPiece) => {
    setState(prev => ({
      ...prev,
      currentBoard: {
        ...prev.currentBoard,
        pieces: [...prev.currentBoard.pieces, piece].slice(0, 10)
      }
    }));
  };

  const removePieceFromBoard = async (id: string) => {
    await StorageManager.deleteImage(id);
    setState(prev => ({
      ...prev,
      currentBoard: {
        ...prev.currentBoard,
        pieces: prev.currentBoard.pieces.filter(p => p.id !== id)
      }
    }));
  };

  const updatePieceInBoard = (id: string, updates: Partial<BoardPiece>) => {
    setState(prev => ({
      ...prev,
      currentBoard: {
        ...prev.currentBoard,
        pieces: prev.currentBoard.pieces.map(p => p.id === id ? { ...p, ...updates } : p)
      }
    }));
  };

  const updateAssessment = (data: AssessmentData) => setState(prev => ({ ...prev, assessment: data }));
  const updatePlan = (plan: ActionPlan) => setState(prev => ({ ...prev, actionPlan: plan }));
  
  const incrementUsage = (type: 'gemini' | 'pexels') => {
    setState(prev => {
      const now = new Date();
      const lastResetStr = prev.apiUsage[type]?.lastReset || now.toISOString();
      const lastReset = new Date(lastResetStr);
      const isNewDay = now.getDate() !== lastReset.getDate() || now.getMonth() !== lastReset.getMonth();
      return {
        ...prev,
        apiUsage: { ...prev.apiUsage, [type]: { count: isNewDay ? 1 : (prev.apiUsage[type]?.count || 0) + 1, lastReset: isNewDay ? now.toISOString() : lastResetStr } }
      };
    });
  };

  const t = translations[state.language];
  const currentYear = new Date().getFullYear();

  if (!isHydrated) return null;

  return (
    <div className="min-h-screen flex flex-col selection:bg-indigo-500/30 selection:text-white overflow-x-hidden">
      <Navbar 
        lang={state.language} 
        setLang={setLanguage} 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage}
        apiUsage={state.apiUsage}
      />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        {currentPage === 'home' && <LandingPage t={t} onStart={() => setCurrentPage('builder')} />}
        {currentPage === 'builder' && (
          <BuilderPage 
            t={t} board={state.currentBoard} updateBoard={updateBoard} addPiece={addPieceToBoard} 
            removePiece={removePieceFromBoard} updatePiece={updatePieceInBoard} onContinue={() => setCurrentPage('assessment')} 
            incrementUsage={incrementUsage} lang={state.language} 
          />
        )}
        {currentPage === 'assessment' && (
          <AssessmentPage 
            t={t} assessment={state.assessment} board={state.currentBoard} updateAssessment={updateAssessment}
            onContinue={() => setCurrentPage('plan')} incrementUsage={incrementUsage} lang={state.language} 
          />
        )}
        {currentPage === 'plan' && (
          <PlanPage 
            t={t} plan={state.actionPlan} assessment={state.assessment} board={state.currentBoard}
            updatePlan={updatePlan} incrementUsage={incrementUsage} lang={state.language} 
          />
        )}
      </main>

      <footer className="py-20 flex flex-col items-center justify-center gap-4 text-center">
        <div className="flex flex-col md:flex-row items-center gap-3 text-[11px] text-slate-400 font-black tracking-[0.4em] uppercase opacity-70">
          <span>NeuroVisionBoard</span>
          <span className="hidden md:inline">•</span>
          <span>{t.footer.designedBy}</span>
          <span className="hidden md:inline">•</span>
          <span>© {currentYear}</span>
        </div>
        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
          {t.footer.allRights}
        </div>
        <div className="w-12 h-0.5 bg-indigo-600/30 rounded-full mt-4"></div>
      </footer>
    </div>
  );
};

export default App;
