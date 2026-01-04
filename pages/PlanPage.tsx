
import React, { useState, useEffect } from 'react';
import { ActionPlan, AssessmentData, VisionBoard, Language, Milestone } from '../types';
import { Type } from '@google/genai';
import { aiService } from '../lib/ai';
import { exportMilestonesAsPDF, exportToCalendar } from '../lib/export';

interface PlanPageProps {
  t: any;
  plan: ActionPlan;
  assessment: AssessmentData;
  board: VisionBoard;
  updatePlan: (plan: ActionPlan) => void;
  incrementUsage: (type: 'gemini' | 'pexels') => void;
  lang: Language;
}

const PlanPage: React.FC<PlanPageProps> = ({ t, plan, assessment, board, updatePlan, incrementUsage, lang }) => {
  const [loading, setLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [refineInput, setRefineInput] = useState('');

  // SYNC LANGUAGE AUTOMATICALLY
  useEffect(() => {
    if (plan.milestones.length > 0 && plan.generatedIn !== lang && !isSyncing && !loading) {
      handleAutoTranslatePlan();
    }
  }, [lang]);

  const handleAutoTranslatePlan = async () => {
    setIsSyncing(true);
    try {
      const currentPlanStr = JSON.stringify(plan.milestones);
      const response = await aiService.generateWithRetry({
        model: 'gemini-3-pro-preview',
        contents: `Translate this JSON action plan to ${lang === 'tr' ? 'TURKISH' : 'ENGLISH'}. Keep the exact JSON structure and professional tone: \n\n ${currentPlanStr}`,
        config: { responseMimeType: 'application/json' }
      });
      
      const translated = JSON.parse(response.text?.trim() || '[]');
      updatePlan({ milestones: translated, generatedIn: lang });
    } catch (e) {
      console.warn("Plan sync failed");
    } finally {
      setIsSyncing(false);
    }
  };

  const generatePlan = async (feedback: string = "") => {
    if (loading) return;
    setLoading(true);
    incrementUsage('gemini');

    try {
      const boardItems = board.pieces.map(p => `- ${p.keyword} (Importance: ${p.size})`).join('\n');
      const prompt = `
        Role: Senior Strategic Success Architect.
        Task: Create a 12-milestone detailed roadmap for a ${board.timelineMonths}-month period.
        Context: 
        1. Goals: ${boardItems}
        2. Neuro-Analysis: ${assessment.analysis}
        3. Custom User Feedback: ${feedback || "Standard optimal path."}
        
        Language: ${lang === 'tr' ? 'Turkish' : 'English'}.
        Rules: Be specific, provide clear actions, align with the timeline.
      `;

      const response = await aiService.generateWithRetry({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              milestones: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    week: { type: Type.NUMBER },
                    description: { type: Type.STRING },
                    actions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    category: { type: Type.STRING }
                  },
                  required: ['title', 'week', 'description', 'actions', 'category']
                }
              }
            }
          }
        }
      });

      const jsonStr = response.text?.trim() || '{"milestones":[]}';
      const result = JSON.parse(jsonStr);
      updatePlan({ milestones: result.milestones.map((m: any, idx: number) => ({ ...m, id: `m-${idx}` })), generatedIn: lang });
      setRefineInput('');
    } catch (error) {
      console.error("Plan generation failed", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (plan.milestones.length === 0 && assessment.analysis) {
      generatePlan();
    }
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-32 text-center animate-fade-in px-4">
        <div className="relative inline-block mb-12">
            <div className="w-32 h-32 border-[12px] border-indigo-100/10 rounded-full"></div>
            <div className="w-32 h-32 border-[12px] border-indigo-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0 shadow-[0_0_30px_rgba(79,70,229,0.5)]"></div>
        </div>
        <h2 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400 uppercase">{t.plan.generating}</h2>
        <p className="text-slate-400 font-bold text-xl uppercase tracking-[0.3em]">{lang === 'tr' ? 'Hayalleriniz Rota Haline Geliyor' : 'Your Dreams are Becoming a Roadmap'}</p>
      </div>
    );
  }

  const sortedMilestones = [...plan.milestones].sort((a, b) => a.week - b.week);

  return (
    <div className="max-w-7xl mx-auto py-12 animate-slide-up pb-24 px-4">
      <div className="flex flex-col lg:flex-row items-center justify-between mb-24 gap-12 text-center lg:text-left">
        <div className="max-w-3xl">
          <div className="inline-block px-4 py-2 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-black uppercase tracking-widest mb-6 border border-indigo-500/20">
            {lang === 'tr' ? 'HAZIR MISINIZ?' : 'ARE YOU READY?'}
          </div>
          <h1 className="text-6xl md:text-8xl font-black text-white mb-6 tracking-tighter leading-[0.9] uppercase">{t.plan.title}</h1>
          <p className="text-slate-400 font-semibold text-xl md:text-2xl leading-relaxed opacity-80">{t.plan.subtitle}</p>
          {isSyncing && <p className="text-indigo-400 text-xs font-black animate-pulse mt-4 uppercase tracking-[0.2em]">{t.common.syncing}</p>}
        </div>
        <div className="flex flex-wrap gap-4 justify-center">
          <button onClick={() => exportMilestonesAsPDF(plan.milestones, lang, t)} className="flex items-center gap-3 bg-white/5 border border-white/10 text-white px-8 py-4 rounded-[2rem] font-black hover:bg-white/10 transition-all shadow-xl text-sm uppercase tracking-widest">
            📄 {t.plan.exportPdf}
          </button>
          <button onClick={() => exportToCalendar(plan.milestones)} className="flex items-center gap-3 bg-indigo-600 text-white px-8 py-4 rounded-[2rem] font-black shadow-2xl shadow-indigo-500/20 hover:bg-indigo-700 transition-all transform active:scale-95 text-sm uppercase tracking-widest">
            📅 {t.plan.exportIcs}
          </button>
        </div>
      </div>

      <div className="relative space-y-16">
        {sortedMilestones.map((milestone, idx) => (
          <div key={milestone.id} className="glass p-8 md:p-12 rounded-[3.5rem] border border-white/5 relative overflow-hidden group hover:bg-white/[0.05] transition-all shadow-2xl">
             <div className="absolute -top-10 -right-10 text-[10rem] font-black text-white opacity-[0.03] group-hover:opacity-[0.08] transition-all pointer-events-none">
                {milestone.week}
             </div>
             <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start">
                <div className="w-16 h-16 shrink-0 rounded-3xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-black text-2xl">
                   {idx + 1}
                </div>
                <div className="flex-grow">
                   <div className="flex flex-wrap items-center gap-4 mb-4">
                      <span className="px-4 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-black uppercase tracking-widest border border-indigo-500/20">{milestone.category}</span>
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{lang === 'tr' ? `HAFTA ${milestone.week}` : `WEEK ${milestone.week}`}</span>
                   </div>
                   <h3 className="text-3xl font-black text-white mb-4 tracking-tight group-hover:text-indigo-400 transition-colors uppercase">{milestone.title}</h3>
                   <p className="text-slate-400 font-medium text-lg leading-relaxed mb-8 italic border-l-4 border-indigo-500/30 pl-6">{milestone.description}</p>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {milestone.actions.map((action, i) => (
                         <div key={i} className="flex items-start gap-3 bg-white/5 p-4 rounded-2xl border border-white/5">
                            <div className="w-5 h-5 shrink-0 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 text-[10px]">✓</div>
                            <span className="text-slate-300 font-bold text-sm">{action}</span>
                         </div>
                      ))}
                   </div>
                </div>
             </div>
          </div>
        ))}
      </div>

      <div className="mt-24 max-w-4xl mx-auto">
        <div className="glass p-4 rounded-[3.5rem] shadow-2xl flex flex-col md:flex-row gap-4 border border-white/10">
          <input 
            type="text" 
            value={refineInput}
            onChange={(e) => setRefineInput(e.target.value)}
            disabled={loading || isSyncing}
            placeholder={t.plan.refinePlaceholder}
            className="flex-grow px-8 py-5 rounded-[2.5rem] bg-white/5 border-none focus:ring-2 focus:ring-indigo-500 transition-all font-bold text-lg"
          />
          <button 
            onClick={() => generatePlan(refineInput)}
            disabled={!refineInput || loading || isSyncing}
            className="px-12 py-5 bg-indigo-600 text-white font-black rounded-[2.5rem] hover:bg-indigo-700 transition-all transform active:scale-95 disabled:opacity-20 whitespace-nowrap text-lg shadow-xl"
          >
            🚀 {t.plan.refineBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlanPage;
