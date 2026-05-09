import { Module } from '@nestjs/common';
import { DrawingController } from './drawing.controller';
import { DrawingService } from './drawing.service';
import { DrawingValidationService } from './drawing-validation.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DrawingSession } from './entities/drawing-session.entity';
import { UserProgress } from './entities/user-progress.entity';
import { MongodbModule } from '../mongodb/mongodb.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([DrawingSession, UserProgress]),
    MongodbModule,
  ],
  controllers: [DrawingController],
  providers: [DrawingService, DrawingValidationService],
  exports: [DrawingService, DrawingValidationService],
})
export class DrawingModule {}
