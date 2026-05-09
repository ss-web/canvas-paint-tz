import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { StrokeDto } from '../dto/stroke.dto';

@Entity('drawing_sessions')
export class DrawingSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  lessonId: string;

  @Column('jsonb')
  strokes: StrokeDto[];

  @Column({ default: false })
  isCompleted: boolean;

  @Column({ type: 'float', default: 0 })
  totalAccuracy: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}


