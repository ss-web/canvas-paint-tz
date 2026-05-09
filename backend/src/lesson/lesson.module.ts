import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LessonController } from './lesson.controller';
import { LessonProgressController, UserProgressController } from './lesson-progress.controller';
import { LessonService } from './lesson.service';
import { LessonSeedService } from './lesson-seed.service';
import { Lesson } from './entities/lesson.entity';
import { UserProgress } from '../drawing/entities/user-progress.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Lesson, UserProgress])],
  controllers: [LessonController, LessonProgressController, UserProgressController],
  providers: [LessonService, LessonSeedService],
  exports: [LessonService],
})
export class LessonModule {}
