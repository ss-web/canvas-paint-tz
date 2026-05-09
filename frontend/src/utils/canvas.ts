import { Stroke } from 'src/types';

export const createStroke = (
  points: number[],
  type: 'line' | 'erase' = 'line',
  stepId: string = 'current'
): Stroke => ({
  id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
  points,
  type,
  stepId,
  timestamp: Date.now(),
  color: '#000000',
  strokeWidth: 2,
});

export const calculateStrokeLength = (points: number[]): number => {
  let length = 0;
  for (let i = 2; i < points.length; i += 2) {
    const dx = points[i] - points[i - 2];
    const dy = points[i + 1] - points[i - 1];
    length += Math.sqrt(dx * dx + dy * dy);
  }
  return length;
};

export const calculateStrokeSmoothness = (points: number[]): number => {
  if (points.length < 6) return 0;
  
  let totalDeviation = 0;
  for (let i = 2; i < points.length - 2; i += 2) {
    const prev = { x: points[i - 2], y: points[i - 1] };
    const curr = { x: points[i], y: points[i + 1] };
    const next = { x: points[i + 2], y: points[i + 3] };
    
    const angle1 = Math.atan2(curr.y - prev.y, curr.x - prev.x);
    const angle2 = Math.atan2(next.y - curr.y, next.x - curr.x);
    const deviation = Math.abs(angle1 - angle2);
    
    totalDeviation += deviation;
  }
  
  return totalDeviation / (points.length / 2 - 2);
};
