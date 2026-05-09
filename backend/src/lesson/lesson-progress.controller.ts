import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LessonService } from './lesson.service';

@ApiTags('lesson-progress')
@Controller('lessons')
export class LessonProgressController {
  constructor(private readonly lessonService: LessonService) {}

  @Post(':lessonId/complete-step')
  @ApiOperation({ summary: 'Complete a lesson step' })
  @ApiResponse({ status: 200, description: 'Step completed successfully' })
  async completeStep(
    @Param('lessonId') lessonId: string,
    @Body() body: { userId: string; stepIndex: number },
  ) {
    return this.lessonService.completeStep(lessonId, body.userId, body.stepIndex);
  }

  @Post(':lessonId/reset-progress')
  @ApiOperation({ summary: 'Reset lesson progress for user' })
  @ApiResponse({ status: 200, description: 'Progress reset successfully' })
  async resetProgress(
    @Param('lessonId') lessonId: string,
    @Body() body: { userId: string },
  ) {
    return this.lessonService.resetProgress(lessonId, body.userId);
  }
}

@ApiTags('user-progress')
@Controller('users')
export class UserProgressController {
  constructor(private readonly lessonService: LessonService) {}

  @Get(':userId/progress/:lessonId')
  @ApiOperation({ summary: 'Get user progress for lesson' })
  @ApiResponse({ status: 200, description: 'User progress retrieved' })
  async getUserProgress(
    @Param('userId') userId: string,
    @Param('lessonId') lessonId: string,
  ) {
    return this.lessonService.getUserProgress(userId, lessonId);
  }
}
