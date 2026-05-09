import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { MongodbModule } from './mongodb/mongodb.module';
import { UserModule } from './user/user.module';
import { LessonModule } from './lesson/lesson.module';
import { DrawingModule } from './drawing/drawing.module';
import { MultiplayerModule } from './multiplayer/multiplayer.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: false, // Use migrations instead
      logging: process.env.NODE_ENV === 'development',
    }),
    MongodbModule,
    UserModule,
    LessonModule,
    DrawingModule,
    MultiplayerModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
