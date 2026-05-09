import * as crypto from 'crypto';
import { In } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(username: string): Promise<User> {
    const user = this.userRepository.create({
      username,
      totalScore: 0,
      level: 1,
      completedLessons: 0,
    });
    return this.userRepository.save(user);
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { username } });
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  async updateScore(userId: string, score: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (user) {
      user.totalScore += score;
      user.level = Math.floor(user.totalScore / 100) + 1;
      return this.userRepository.save(user);
    }
    throw new Error('User not found');
  }

  async completeLesson(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (user) {
      user.completedLessons += 1;
      return this.userRepository.save(user);
    }
    throw new Error('User not found');
  }

  async createOrGetByIP(ipAddress: string): Promise<User> {
    // Ищем пользователя по IP
    let user = await this.userRepository.findOne({ where: { ipAddress } });
    
    if (!user) {
      // Создаем нового пользователя с IP
      user = this.userRepository.create({
        username: `user-${Date.now()}`,
        ipAddress,
        totalScore: 0,
        level: 0,
        completedLessons: 0,
      });
      user = await this.userRepository.save(user);
    }
    
    return user;
  }

  /**
   * Создает уникальный ID на основе IP и браузерной информации
   */
  private generateUserFingerprint(ipAddress: string, browserFingerprint: string): string {
    const combined = `${ipAddress}-${browserFingerprint}`;
    return crypto.createHash('sha256').update(combined).digest('hex').substring(0, 16);
  }

  async createOrGetByIPAndFingerprint(ipAddress: string, browserFingerprint: string): Promise<User> {
    // Генерируем уникальный ID на основе IP + браузерной информации
    const userFingerprint = this.generateUserFingerprint(ipAddress, browserFingerprint);
    
    // Ищем пользователя по уникальному fingerprint
    let user = await this.userRepository.findOne({ where: { fingerprint: userFingerprint } });
    
    if (!user) {
      try {
        // Создаем нового пользователя с уникальным ID
        user = this.userRepository.create({
          username: `user-${userFingerprint}`,
          ipAddress: ipAddress, // Сохраняем реальный IP
          fingerprint: userFingerprint, // Используем fingerprint как уникальный идентификатор
          totalScore: 0,
          level: 0,
          completedLessons: 0,
        });
        user = await this.userRepository.save(user);
      } catch (error: unknown) {
        const err = error as Error & { code?: string };
        // Если пользователь уже существует (race condition), получаем его
        if (err.code === '23505') { // PostgreSQL unique constraint violation
          user = await this.userRepository.findOne({ where: { fingerprint: userFingerprint } });
          if (!user) {
            throw new Error('User creation failed and could not be retrieved');
          }
        } else {
          throw error;
        }
      }
    }
    
    return user;
  }

  /**
   * Получает правильное имя пользователя из PostgreSQL по старому userId
   * Старый userId имеет формат: user-1760994125571-2u863bul0
   * Правильное имя имеет формат: user-43035eaddacf2b96 (из fingerprint)
   */
  async getCorrectUsernameByOldUserId(oldUserId: string): Promise<string | null> {
    // Если oldUserId уже в правильном формате, возвращаем его
    if (oldUserId.startsWith('user-') && oldUserId.length === 20) {
      return oldUserId;
    }

    // Ищем пользователя по старому имени
    const user = await this.userRepository.findOne({ where: { username: oldUserId } });
    if (user) {
      return user.username;
    }

    // Если не найден, возвращаем старое имя (fallback)
    return oldUserId;
  }

  /**
   * Валидирует список имен пользователей и возвращает только существующих в PostgreSQL
   */
  async validateAndFilterExistingUsers(usernames: string[]): Promise<string[]> {
    if (!usernames || usernames.length === 0) {
      return [];
    }

    const existingUsers = await this.userRepository.find({
      where: { username: In(usernames) }
    });

    return existingUsers.map(user => user.username);
  }

  /**
   * Получает информацию о пользователях из PostgreSQL по списку имен
   */
  async getUsersByUsernames(usernames: string[]): Promise<User[]> {
    if (!usernames || usernames.length === 0) {
      return [];
    }

    return await this.userRepository.find({
      where: { username: In(usernames) }
    });
  }
}

