
export interface EnvironmentData {
  timestamp: string;
  noise: number; // in dB
  light: number; // in Lux
  temperature: number; // in Celsius
  focusScore: number; // 0-100 scale
}

export type StudentBehavior = 'talking' | 'distributing' | 'eating' | 'breaking_rules';

export interface BehaviorLog {
  type: StudentBehavior;
  timestamp: string;
}

export interface BehaviorData {
  id: string;
  studentName: string;
  status: 'حاضر' | 'متأخر' | 'غائب';
  arrivalTime: string;
  crowdingLevel: number; // 1-10 scale
  behaviors: BehaviorLog[];
}

export interface Recommendation {
  id: string;
  category: 'إدارة' | 'معلم' | 'بيئة';
  message: string;
  priority: 'عالية' | 'متوسطة' | 'عادية';
}

export interface ClassroomState {
  id: string;
  name: string;
  env: EnvironmentData[];
  behavior: BehaviorData[];
  lastUpdate: string;
}
