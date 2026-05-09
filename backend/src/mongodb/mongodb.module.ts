import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Stroke, StrokeSchema } from './schemas/stroke.schema';
import { MultiplayerSession, MultiplayerSessionSchema } from './schemas/multiplayer-session.schema';
import { StrokeService } from './stroke.service';
import { MultiplayerSessionService } from './multiplayer-session.service';

@Module({
  imports: [
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/canvaspaint'),
    MongooseModule.forFeature([
      { name: Stroke.name, schema: StrokeSchema },
      { name: MultiplayerSession.name, schema: MultiplayerSessionSchema },
    ]),
  ],
  providers: [StrokeService, MultiplayerSessionService],
  exports: [StrokeService, MultiplayerSessionService],
})
export class MongodbModule {}