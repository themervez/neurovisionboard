
export type Language = 'tr' | 'en';

export interface BoardPiece {
  id: string;
  keyword: string;
  imageUrl: string;
  category: string;
  size: 'sm' | 'md' | 'lg';
  x: number;
  y: number;
}

export interface VisionBoard {
  id: string;
  title: string;
  timelineMonths: number;
  pieces: BoardPiece[];
}

export interface AssessmentData {
  responses: Record<string, string>;
  analysis?: string;
  generatedIn?: Language; // Track language for sync
}

export interface Milestone {
  id: string;
  title: string;
  week: number;
  description: string;
  actions: string[];
  category: string;
}

export interface ActionPlan {
  milestones: Milestone[];
  generatedIn?: Language; // Track language for sync
}

export interface ApiUsage {
  gemini: { count: number; lastReset: string; };
  pexels: { count: number; lastReset: string; };
}

export interface AppState {
  language: Language;
  currentBoard: VisionBoard;
  assessment: AssessmentData;
  actionPlan: ActionPlan;
  apiUsage: ApiUsage;
}
