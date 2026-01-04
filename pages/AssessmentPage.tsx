
import React, { useState, useEffect } from 'react';
import { AssessmentData, VisionBoard, Language } from '../types';
import { aiService } from '../lib/ai';
import { exportMilestonesAsPDF } from '../lib/export';

interface AssessmentPageProps {
  t: any;
  assessment: AssessmentData;
  board: VisionBoard;
  updateAssessment: (data: AssessmentData) => void;
  onContinue: () => void;
  incrementUsage: (type: 'gemini' | 'pexels') => void;
  lang: Language;
}

const AssessmentPage: React.FC<AssessmentPageProps> = ({ t, assessment, board, updateAssessment, onContinue, incrementUsage, lang }) => {
  const [loading, setLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [responses, setResponses] = useState<Record<string, string>>(assessment.responses || {});

  // SYNC LANGUAGE AUTOMATICALLY
  useEffect(() => {
    if (assessment.analysis && assessment.generatedIn !== lang && !isSyncing && !loading) {
      handleAutoTranslate();
    }
  }, [lang]);

  const handleAutoTranslate = async () => {
    setIsSyncing(true);
    try {
      const response = await aiService.generateWithRetry({
        model: 'gemini-3-pro-preview',
        contents: `Translate this neural vision analysis to ${lang === 'tr' ? 'TURKISH' : 'ENGLISH'}. Maintain the deep psychological and motivating tone: \n\n ${assessment.analysis}`,
      });
      updateAssessment({ ...assessment, analysis: response.text?.trim(), generatedIn: lang });
    } catch (e) {
      console.warn("Analysis translation failed");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleGenerate = async () => {
    if (loading) return;
    setLoading(true);
    incrementUsage('gemini');
    try {
      const pieceContext = board.pieces.map(p => p.keyword).join(', ');
      const userAnswers = Object.values(responses).join(' ');
      
      const prompt = `
        Role: Senior Cognitive Growth Architect. 
        Context: Vision goals (${pieceContext}) and user insights (${userAnswers}). 
        Task: Perform a deep neuro-psychological analysis of these goals. How do they interconnect? What are the potential cognitive barriers? How can the user optimize their neural pathways for these specific achievements?
        Language: ${lang === 'tr' ? 'Turkish' : 'English'}.
        Deliver a high-impact narrative analysis.
      `;
      
      const response = await aiService.generateWithRetry({ 
        model: 'gemini-3-pro-preview', 
        contents: prompt 
      });
      
      updateAssessment({ responses, analysis: response.text?.trim(), generatedIn: lang });
    } catch (error) {
      console.error("Analysis generation failed", error);
    } finally {
      setLoading(false);
    }
  };

  if (assessment.analysis && !loading) {
    return (
      <div className="max-w-5xl mx-auto py-12 animate-slide-up px-4">
        <div className="mb-12 text-center">
          <div className="inline-block px-4 py-1 bg-indigo-500/10 text-indigo-400 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-4 border border-indigo-500/20 shadow-lg">
             {t.assessment.visionReport}
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter mb-4 uppercase">{t.assessment.resultTitle}</h1>
          {isSyncing && <p className="text-indigo-400 text-xs font-black animate-pulse uppercase tracking-widest">{t.common.syncing}</p>}
        </div>

        <div className="glass-light p-8 md:p-20 rounded-[4rem] border-t-8 border-indigo-500 relative overflow-hidden shadow-2xl">
          <div className="relative z-10 text-xl md:text-2xl font-medium italic whitespace-pre-wrap selection:bg-indigo-500/30 text-slate-200 leading-relaxed">
            {assessment.analysis}
          </div>
        </div>

        <div className="mt-16 flex flex-col sm:flex-row justify-between items-center gap-8">
          <button onClick={() => updateAssessment({ ...assessment, analysis: undefined })} className="px-8 py-4 text-slate-500 font-black uppercase tracking-widest text-xs hover:text-white transition-colors">← {t.common.back}</button>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <button onClick={() => exportMilestonesAsPDF([], lang, t, assessment.analysis)} className="px-10 py-5 glass border border-white/10 text-white font-black rounded-2xl text-sm uppercase tracking-widest hover:bg-white/5 shadow-xl">📄 {t.assessment.downloadPdf}</button>
            <button onClick={onContinue} disabled={isSyncing} className="px-14 py-6 bg-indigo-600 text-white font-black rounded-[2rem] shadow-2xl shadow-indigo-500/30 text-lg uppercase tracking-widest hover:bg-indigo-700 transition-all active:scale-95 disabled:opacity-30">
              {t.assessment.toPlan}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-12 animate-fade-in px-4">
      <div className="mb-12 text-center">
        <h1 className="text-5xl md:text-7xl font-black text-white mb-4 tracking-tighter uppercase">{t.assessment.title}</h1>
        <p className="text-slate-400 font-medium text-xl opacity-70 leading-relaxed">{t.assessment.subtitle}</p>
      </div>

      <div className="glass p-8 md:p-16 rounded-[4rem] border border-white/5 space-y-12 shadow-2xl">
        {t.assessment.questions.map((q: string, i: number) => (
          <div key={i} className="space-y-6">
            <p className="text-xl md:text-2xl font-black text-indigo-300 leading-tight">{i+1}. {q}</p>
            <textarea value={responses[i] || ''} onChange={(e) => setResponses({ ...responses, [i]: e.target.value })} 
              className="w-full h-44 p-6 md:p-8 rounded-[2.5rem] bg-white/5 border border-white/10 text-white font-medium text-lg focus:ring-2 focus:ring-indigo-500 transition-all" />
          </div>
        ))}
        <button onClick={handleGenerate} disabled={loading || Object.keys(responses).length < 2} className="w-full bg-indigo-600 text-white py-8 rounded-[3rem] font-black text-2xl active:scale-95 disabled:opacity-30 shadow-2xl shadow-indigo-500/30 hover:bg-indigo-700 transition-all">
          {loading ? t.assessment.analyzing : t.assessment.generatePlan}
        </button>
      </div>
    </div>
  );
};

export default AssessmentPage;
