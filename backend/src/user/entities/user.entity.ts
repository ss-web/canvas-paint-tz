import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  username: string;

  @Column({ nullable: true })
  ipAddress: string;

  @Column({ nullable: true, unique: true })
  fingerprint: string;

  @Column({ type: 'float', default: 0 })
  totalScore: number;

  @Column({ default: 0 })
  level: number;

  @Column({ default: 0 })
  completedLessons: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

