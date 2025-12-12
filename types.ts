export enum AppStage {
  PROFILE = 'PROFILE',
  CV_UPLOAD = 'CV_UPLOAD',
  JOB_MISSION = 'JOB_MISSION',
  PROCESSING = 'PROCESSING',
  RESULTS = 'RESULTS',
  VAULT = 'VAULT',
}

export interface UserProfile {
  name: string;
  currentTitle: string;
}

export interface GapAnalysisReport {
  matchScore: number;
  missingHardSkills: string[];
  missingSoftSkills: string[];
  hiringManagerPainPoint: string;
  jobTitle: string;
  companyName: string;
}

export interface StrategyPlan {
  tone: string;
  narrativePivot: string;
  parallelSkills: { missing: string; parallel: string }[];
}

export interface TailoredResult {
  markdownCV: string;
}

export interface SavedMission {
  id: string;
  timestamp: number;
  jobTitle: string;
  companyName: string;
  tailoredCV: string;
  analysis: GapAnalysisReport;
  strategy: StrategyPlan;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface AppState {
  stage: AppStage;
  score: number;
  profile: UserProfile;
  cvContent: string;
  jdContent: string;
  analysis: GapAnalysisReport | null;
  strategy: StrategyPlan | null;
  tailoredCV: string | null;
  processingStep: number; // 0: Analyst, 1: Strategist, 2: Tailleur
  savedMissions: SavedMission[];
  // Version Control
  cvHistory: string[];
  historyIndex: number;
}

export const INITIAL_SCORE = 0;
export const POINTS_PROFILE = 10;
export const POINTS_CV = 10;
export const POINTS_MISSION_COMPLETE = 50;