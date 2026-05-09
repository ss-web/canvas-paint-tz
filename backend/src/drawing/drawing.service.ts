import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DrawingSession } from './entities/drawing-session.entity';
import { UserProgress } from './entities/user-progress.entity';
import { DrawingValidationService } from './drawing-validation.service';
import { StrokeDto } from './dto/stroke.dto';
import { StrokeService } from '../mongodb/stroke.service';

@Injectable()
export class DrawingService {
  constructor(
    @InjectRepository(DrawingSession)
    private drawingSessionRepository: Repository<DrawingSession>,
    @InjectRepository(UserProgress)
    private userProgressRepository: Repository<UserProgress>,
    private validationService: DrawingValidationService,
    private strokeService: StrokeService,
  ) {}

  async processStroke(userId: string, lessonId: string, stroke: StrokeDto) {
    // Validate stroke against current step
    const validation = await this.validationService.validateStroke(
      lessonId,
      stroke,
    );

    // Save stroke to MongoDB (real-time data)
    await this.strokeService.create({
      id: stroke.id,
      points: stroke.points,
      type: stroke.type,
      stepId: stroke.stepId,
      userId,
      lessonId,
      timestamp: stroke.timestamp,
      color: stroke.color,
      strokeWidth: stroke.strokeWidth,
    });

    // Also save to PostgreSQL for session tracking
    await this.saveStrokeToSession(userId, lessonId, stroke);

    // Update user progress
    if (validation.isValid) {
      await this.updateProgress(userId, lessonId, validation.accuracy);
    }

    return {
      isValid: validation.isValid,
      accuracy: validation.accuracy,
      feedback: validation.feedback,
    };
  }

  private async saveStrokeToSession(userId: string, lessonId: string, stroke: StrokeDto) {
    const session = await this.drawingSessionRepository.findOne({
      where: { userId, lessonId },
    });

    if (session) {
      session.strokes.push(stroke);
      await this.drawingSessionRepository.save(session);
    } else {
      const newSession = this.drawingSessionRepository.create({
        userId,
        lessonId,
        strokes: [stroke],
      });
      await this.drawingSessionRepository.save(newSession);
    }
  }

  private async updateProgress(userId: string, lessonId: string, accuracy: number) {
    const progress = await this.userProgressRepository.findOne({
      where: { userId, lessonId },
    });

    if (progress) {
      progress.accuracyScores.push(accuracy);
      progress.totalScore += accuracy;
      await this.userProgressRepository.save(progress);
    } else {
      const newProgress = this.userProgressRepository.create({
        userId,
        lessonId,
        accuracyScores: [accuracy],
        totalScore: accuracy,
      });
      await this.userProgressRepository.save(newProgress);
    }
  }

  async getDrawingSession(userId: string, lessonId: string) {
    return this.drawingSessionRepository.findOne({
      where: { userId, lessonId },
    });
  }

  // MongoDB methods for real-time data
  async getStrokesForLesson(userId: string, lessonId: string) {
    return this.strokeService.findByUserAndLesson(userId, lessonId);
  }

  async getStrokesForRoom(roomId: string) {
    return this.strokeService.findByRoom(roomId);
  }

  async clearStrokesForLesson(userId: string, lessonId: string) {
    await this.strokeService.deleteByUserAndLesson(userId, lessonId);
  }

  async updateStroke(strokeId: string, strokeData: any) {
    return this.strokeService.update(strokeId, strokeData);
  }

  async deleteStroke(strokeId: string) {
    return this.strokeService.delete(strokeId);
  }
}
