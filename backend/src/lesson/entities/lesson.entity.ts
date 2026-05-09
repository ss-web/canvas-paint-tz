import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('lessons')
export class Lesson {
  @PrimaryColumn()
  id: string;

  @Column()
  title: string;

  @Column()
  description: string;

  @Column({ enum: ['beginner', 'intermediate', 'advanced'] })
  difficulty: string;

  @Column({ type: 'jsonb' })
  steps: any[];

  @Column({ type: 'int', default: 0 })
  estimatedTime: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'int', default: 0 })
  order: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
