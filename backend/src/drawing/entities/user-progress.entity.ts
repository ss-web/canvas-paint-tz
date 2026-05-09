import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('user_progress')
export class UserProgress {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  lessonId: string;

  @Column('jsonb')
  accuracyScores: number[];

  @Column('jsonb', { default: '[]' })
  completedSteps: number[];

  @Column({ type: 'float', default: 0 })
  totalScore: number;

  @Column({ default: 0 })
  currentStep: number;

  @Column({ default: false })
  isCompleted: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
