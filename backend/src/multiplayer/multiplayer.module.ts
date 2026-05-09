import { Module } from '@nestjs/common';
import { MultiplayerGateway } from './multiplayer.gateway';
import { MultiplayerController } from './multiplayer.controller';
import { RedisService } from './redis.service';
import { DrawingModule } from '../drawing/drawing.module';
import { MongodbModule } from '../mongodb/mongodb.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [DrawingModule, MongodbModule, UserModule],
  controllers: [MultiplayerController],
  providers: [MultiplayerGateway, RedisService],
  exports: [RedisService],
})
export class MultiplayerModule {}
