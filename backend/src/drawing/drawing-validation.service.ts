import { Injectable } from '@nestjs/common';
import { StrokeDto } from './dto/stroke.dto';

interface ValidationResult {
  isValid: boolean;
  accuracy: number;
  feedback: string;
}

@Injectable()
export class DrawingValidationService {
  async validateStroke(lessonId: string, stroke: StrokeDto): Promise<ValidationResult> {
    // Simulate ML validation (in real implementation, this would call ML service)
    await this.simulateMLProcessing();
    
    // Basic validation logic
    const accuracy = this.calculateAccuracy(stroke);
    const isValid = accuracy > 0.7;
    
    return {
      isValid,
      accuracy,
      feedback: isValid 
        ? 'Great job! Keep going.' 
        : 'Try to follow the reference more closely.',
    };
  }

  private async simulateMLProcessing(): Promise<void> {
    // Simulate 100ms ML processing time
    return new Promise(resolve => setTimeout(resolve, 100));
  }

  private calculateAccuracy(stroke: StrokeDto): number {
    // Simplified accuracy calculation
    // In real implementation, this would compare with reference strokes
    const pointCount = stroke.points.length / 2;
    const smoothness = this.calculateSmoothness(stroke.points);
    const length = this.calculateLength(stroke.points);
    
    // Normalize metrics to 0-1 range
    const smoothnessScore = Math.min(smoothness / 10, 1);
    const lengthScore = Math.min(length / 100, 1);
    
    return (smoothnessScore + lengthScore) / 2;
  }

  private calculateSmoothness(points: number[]): number {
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
  }

  private calculateLength(points: number[]): number {
    let length = 0;
    for (let i = 2; i < points.length; i += 2) {
      const dx = points[i] - points[i - 2];
      const dy = points[i + 1] - points[i - 1];
      length += Math.sqrt(dx * dx + dy * dy);
    }
    return length;
  }
}


