import { Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService {
  private redis: Redis;

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
    });
  }

  async addPlayerToRoom(roomId: string, userId: string): Promise<void> {
    const key = `room:${roomId}:players`;
    await this.redis.sadd(key, userId);
    await this.redis.expire(key, 3600); // 1 hour TTL
  }

  async removePlayerFromRoom(roomId: string, userId: string): Promise<void> {
    const key = `room:${roomId}:players`;
    await this.redis.srem(key, userId);
  }

  async getRoomPlayers(roomId: string): Promise<string[]> {
    const key = `room:${roomId}:players`;
    return await this.redis.smembers(key);
  }

  async getRoomSize(roomId: string): Promise<number> {
    const key = `room:${roomId}:players`;
    return await this.redis.scard(key);
  }

  async publishStroke(roomId: string, stroke: any): Promise<void> {
    const channel = `room:${roomId}:strokes`;
    await this.redis.publish(channel, JSON.stringify(stroke));
  }

  async subscribeToRoom(roomId: string, callback: (stroke: any) => void): Promise<void> {
    const channel = `room:${roomId}:strokes`;
    this.redis.subscribe(channel);
    
    this.redis.on('message', (channel, message) => {
      if (channel === `room:${roomId}:strokes`) {
        callback(JSON.parse(message));
      }
    });
  }
}


