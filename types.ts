
export enum Intensity {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High'
}

export interface SessionNote {
  id: string;
  date: string;
  therapist: string;
  observation: string;
  progressLevel: number; // 0 to 100
}

export interface BehavioralEntry {
  id: string;
  timestamp: string;
  trigger: string;
  behavior: string;
  intensity: Intensity;
  duration: number; // minutes
}

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  diagnosisDate: string;
  strengths: string[];
  challenges: string[];
  photoUrl: string;
}
