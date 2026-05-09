import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { User } from '../user/entities/user.entity';
import { Lesson } from '../lesson/entities/lesson.entity';
import { UserProgress } from '../drawing/entities/user-progress.entity';
import { DrawingSession } from '../drawing/entities/drawing-session.entity';
import * as path from 'path';

config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [User, Lesson, UserProgress, DrawingSession],
  migrations: [path.join(__dirname, 'migrations', '*.ts')],
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});
