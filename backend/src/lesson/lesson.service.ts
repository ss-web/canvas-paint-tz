import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lesson } from './entities/lesson.entity';
import { UserProgress } from '../drawing/entities/user-progress.entity';

@Injectable()
export class LessonService {
  constructor(
    @InjectRepository(Lesson)
    private lessonRepository: Repository<Lesson>,
    @InjectRepository(UserProgress)
    private userProgressRepository: Repository<UserProgress>,
  ) {}

  async findAll(): Promise<Lesson[]> {
    return this.lessonRepository.find({
      where: { isActive: true },
      order: { order: 'ASC' },
    });
  }

  async findById(id: string): Promise<Lesson | null> {
    return this.lessonRepository.findOne({ where: { id } });
  }

  async findByDifficulty(difficulty: string): Promise<Lesson[]> {
    return this.lessonRepository.find({
      where: { difficulty, isActive: true },
      order: { order: 'ASC' },
    });
  }

  async create(lessonData: Partial<Lesson>): Promise<Lesson> {
    const lesson = this.lessonRepository.create(lessonData);
    return this.lessonRepository.save(lesson);
  }

  async update(id: string, lessonData: Partial<Lesson>): Promise<Lesson> {
    await this.lessonRepository.update(id, lessonData);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.lessonRepository.update(id, { isActive: false });
  }

  async completeStep(lessonId: string, userId: string, stepIndex: number) {
    // Find or create user progress
    let progress = await this.userProgressRepository.findOne({
      where: { userId, lessonId },
    });

    if (!progress) {
      progress = this.userProgressRepository.create({
        userId,
        lessonId,
        accuracyScores: [],
        completedSteps: [], // Инициализируем completedSteps
        totalScore: 0,
        currentStep: 0,
        isCompleted: false,
      });
    } else {
      // Убеждаемся, что completedSteps инициализирован
      if (!progress.completedSteps) {
        progress.completedSteps = [];
      }
    }

    // Update progress
    if (!progress.completedSteps.includes(stepIndex)) {
      progress.completedSteps.push(stepIndex);
    }
    progress.currentStep = Math.max(progress.currentStep, stepIndex + 1);
    progress.isCompleted = progress.completedSteps.length >= 3; // Assuming 3 steps for smiley face

    await this.userProgressRepository.save(progress);

    return {
      success: true,
      currentStep: progress.currentStep,
      completedSteps: progress.completedSteps,
      isCompleted: progress.isCompleted,
    };
  }

  async resetProgress(lessonId: string, userId: string) {
    const progress = await this.userProgressRepository.findOne({
      where: { userId, lessonId },
    });

    if (progress) {
      progress.completedSteps = [];
      progress.currentStep = 0;
      progress.isCompleted = false;
      await this.userProgressRepository.save(progress);
    }

    return { success: true };
  }

  async getUserProgress(userId: string, lessonId: string) {
    const progress = await this.userProgressRepository.findOne({
      where: { userId, lessonId },
    });

    if (!progress) {
      return {
        currentStep: 0,
        completedSteps: [],
        totalSteps: 3,
        isCompleted: false,
      };
    }

    return {
      currentStep: progress.currentStep,
      completedSteps: progress.completedSteps || [], // Безопасная проверка
      totalSteps: 3,
      isCompleted: progress.isCompleted,
    };
  }
}
