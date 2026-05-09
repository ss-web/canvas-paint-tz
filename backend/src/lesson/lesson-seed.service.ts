import { Injectable, OnModuleInit } from '@nestjs/common';
import { LessonService } from './lesson.service';
import { initialLessons } from './lesson.seed';

@Injectable()
export class LessonSeedService implements OnModuleInit {
  constructor(private readonly lessonService: LessonService) {}

  async onModuleInit() {
    await this.seedLessons();
  }

  private async seedLessons() {
    for (const lessonData of initialLessons) {
      const existingLesson = await this.lessonService.findById(lessonData.id);
      if (!existingLesson) {
        await this.lessonService.create(lessonData);
        console.log(`Seeded lesson: ${lessonData.title}`);
      }
    }
  }
}


