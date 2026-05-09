import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MultiplayerSession, MultiplayerSessionSchema } from './schemas/multiplayer-session.schema';

@Injectable()
export class MultiplayerSessionService {
  constructor(
    @InjectModel(MultiplayerSession.name) private sessionModel: Model<MultiplayerSession>,
  ) {}

  async create(roomId: string, lessonId: string, players: string[]): Promise<MultiplayerSession> {
    const session = new this.sessionModel({
      roomId,
      lessonId,
      players,
      strokes: [],
      isActive: true,
      startedAt: new Date(),
    });
    return session.save();
  }

  async findByRoomId(roomId: string): Promise<MultiplayerSession | null> {
    return this.sessionModel.findOne({ roomId }).exec();
  }

  async addPlayer(roomId: string, playerId: string): Promise<MultiplayerSession> {
    return this.sessionModel.findOneAndUpdate(
      { roomId },
      { $addToSet: { players: playerId } },
      { new: true }
    ).exec();
  }

  async removePlayer(roomId: string, playerId: string): Promise<MultiplayerSession> {
    return this.sessionModel.findOneAndUpdate(
      { roomId },
      { $pull: { players: playerId } },
      { new: true }
    ).exec();
  }

  async addStroke(roomId: string, stroke: any): Promise<MultiplayerSession> {
    return this.sessionModel.findOneAndUpdate(
      { roomId },
      { $push: { strokes: stroke } },
      { new: true }
    ).exec();
  }

  async endSession(roomId: string): Promise<MultiplayerSession> {
    return this.sessionModel.findOneAndUpdate(
      { roomId },
      { isActive: false, endedAt: new Date() },
      { new: true }
    ).exec();
  }

  async getActiveSessions(): Promise<MultiplayerSession[]> {
    return this.sessionModel.find({ isActive: true }).exec();
  }

  async getActiveRooms(lessonId: string): Promise<any[]> {
    const sessions = await this.sessionModel.find({ 
      isActive: true, 
      lessonId: lessonId 
    }).exec();
    
    return sessions.map(session => ({
      id: session.roomId,
      name: `Room ${session.roomId}`,
      playerCount: session.players.length,
      maxPlayers: 4,
      lessonId: session.lessonId,
      createdAt: session.startedAt.toISOString()
    }));
  }

  async createRoom(lessonId: string, roomName: string): Promise<any> {
    const roomId = `room-${Date.now()}`;
    const session = await this.create(roomId, lessonId, []);
    
    return {
      id: session.roomId,
      name: roomName,
      playerCount: 0,
      maxPlayers: 4,
      lessonId: session.lessonId,
      createdAt: session.startedAt.toISOString()
    };
  }

  async getRoomStatus(roomId: string): Promise<any> {
    const session = await this.findByRoomId(roomId);
    if (!session) {
      return null;
    }
    
    return {
      id: session.roomId,
      name: `Room ${session.roomId}`,
      playerCount: session.players.length,
      maxPlayers: 4,
      lessonId: session.lessonId,
      isActive: session.isActive,
      createdAt: session.startedAt.toISOString()
    };
  }

  async clearAllRooms(): Promise<any> {
    const result = await this.sessionModel.deleteMany({});
    console.log(`Cleared ${result.deletedCount} rooms from MongoDB`);
    return { message: `Cleared ${result.deletedCount} rooms`, deletedCount: result.deletedCount };
  }

  async cleanupOldSessions(beforeDate: Date): Promise<any> {
    const result = await this.sessionModel.deleteMany({ 
      createdAt: { $lt: beforeDate } 
    });
    return { deletedCount: result.deletedCount };
  }
}

