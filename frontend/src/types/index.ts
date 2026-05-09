export interface Stroke {
  id: string;
  points: number[];
  type: 'line' | 'erase';
  stepId: string;
  timestamp: number;
  color?: string;
  strokeWidth?: number;
}

export interface User {
  id: string;
  username: string;
  totalScore: number;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  steps: number;
  estimatedTime: string;
}

export interface RoomData {
  roomId: string;
  players: string[];
  lessonId: string;
  isConnected: boolean;
}


