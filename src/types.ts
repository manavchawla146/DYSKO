export type DyslexiaType = 'phonological' | 'surface' | 'rapidNaming' | 'visual' | 'memory' | 'none';

export interface UserProfile {
  uid: string;
  name: string;
  role: 'student' | 'parent' | 'admin';
  dyslexiaType: DyslexiaType;
  detailedAssessmentResults?: any[];
  currentLevel: number;
  xp: number;
  streak: number;
  lastActive: string;
  difficultyFactor: number; // 0.5 to 2.0
}

export interface ProgressLog {
  id?: string;
  userId: string;
  exerciseId: string;
  type: string;
  score: number;
  timeTaken: number;
  errors: string[];
  timestamp: string;
}

export interface Exercise {
  id: string;
  title: string;
  type: 'phonics' | 'visual' | 'memory' | 'reading';
  difficulty: number;
  content: any;
  instructions: string;
}

export interface ParentTip {
  id: string;
  title: string;
  content: string;
  category: string;
}
