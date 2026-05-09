import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DrawingService } from './drawing.service';
import { StrokeDto } from './dto/stroke.dto';

@ApiTags('drawing')
@Controller('drawing')
export class DrawingController {
  constructor(private readonly drawingService: DrawingService) {}

  @Post('stroke')
  @ApiOperation({ summary: 'Process a drawing stroke' })
  @ApiResponse({ status: 200, description: 'Stroke processed successfully' })
  async processStroke(@Body() stroke: StrokeDto) {
    return this.drawingService.processStroke(
      stroke.userId,
      stroke.lessonId,
      stroke,
    );
  }

  @Get('session/:userId/:lessonId')
  @ApiOperation({ summary: 'Get drawing session for user and lesson' })
  @ApiResponse({ status: 200, description: 'Drawing session retrieved' })
  async getDrawingSession(
    @Param('userId') userId: string,
    @Param('lessonId') lessonId: string,
  ) {
    return this.drawingService.getDrawingSession(userId, lessonId);
  }

  @Get('strokes/:userId/:lessonId')
  @ApiOperation({ summary: 'Get all strokes for user and lesson from MongoDB' })
  @ApiResponse({ status: 200, description: 'Strokes retrieved successfully' })
  async getStrokesForLesson(
    @Param('userId') userId: string,
    @Param('lessonId') lessonId: string,
  ) {
    return this.drawingService.getStrokesForLesson(userId, lessonId);
  }

  @Get('strokes/room/:roomId')
  @ApiOperation({ summary: 'Get all strokes for a multiplayer room' })
  @ApiResponse({ status: 200, description: 'Room strokes retrieved successfully' })
  async getStrokesForRoom(@Param('roomId') roomId: string) {
    return this.drawingService.getStrokesForRoom(roomId);
  }

  @Post('strokes/clear/:userId/:lessonId')
  @ApiOperation({ summary: 'Clear all strokes for user and lesson' })
  @ApiResponse({ status: 200, description: 'Strokes cleared successfully' })
  async clearStrokesForLesson(
    @Param('userId') userId: string,
    @Param('lessonId') lessonId: string,
  ) {
    await this.drawingService.clearStrokesForLesson(userId, lessonId);
    return { message: 'Strokes cleared successfully' };
  }
}
