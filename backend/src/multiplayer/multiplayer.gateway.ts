import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { Injectable } from '@nestjs/common';
import { DrawingService } from '../drawing/drawing.service';
import { RedisService } from './redis.service';
import { StrokeDto } from '../drawing/dto/stroke.dto';
import { MultiplayerSessionService } from '../mongodb/multiplayer-session.service';
import { UserService } from '../user/user.service';

interface JoinRoomData {
  roomId: string;
  userId: string;
  lessonId?: string;
}

@Injectable()
@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  },
})
export class MultiplayerGateway implements OnGatewayConnection, OnGatewayDisconnect {
  constructor(
    private drawingService: DrawingService,
    private redisService: RedisService,
    private multiplayerSessionService: MultiplayerSessionService,
    private userService: UserService,
  ) {}

  async handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
    
    // Clean up old sessions on new connection
    await this.cleanupOldSessions();
  }

  private async cleanupOldSessions() {
    try {
      // Remove sessions older than 1 hour
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const result = await this.multiplayerSessionService.cleanupOldSessions(oneHourAgo);
      if (result.deletedCount > 0) {
        console.log(`Cleaned up ${result.deletedCount} old sessions`);
      }
    } catch (error) {
      console.error('Error cleaning up old sessions:', error);
    }
  }

  async handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    // Remove from all rooms
    const rooms = Array.from(client.rooms);
    for (const room of rooms) {
      if (room !== client.id) {
        await this.leaveRoom(client, room); // No correctUsername available on disconnect
      }
    }
  }

  @SubscribeMessage('join-room')
  async handleJoinRoom(
    @MessageBody() data: JoinRoomData,
    @ConnectedSocket() client: Socket,
  ) {
    console.log('Received join-room event:', data);
    const { roomId, userId } = data;
    
    // Получаем правильное имя пользователя из PostgreSQL
    const correctUsername = await this.userService.getCorrectUsernameByOldUserId(userId);
    console.log(`Converting old userId ${userId} to correct username: ${correctUsername}`);
    
    // Check room capacity (max 4 players)
    const roomSize = await this.redisService.getRoomSize(roomId);
    console.log('Current room size:', roomSize);
    if (roomSize >= 4) {
      console.log('Room is full, rejecting connection');
      client.emit('room-full');
      return;
    }

    // Join room
    await client.join(roomId);
    await this.redisService.addPlayerToRoom(roomId, correctUsername);
    console.log(`User ${correctUsername} joined room ${roomId}`);
    
    // Create or update MongoDB session
    let session = await this.multiplayerSessionService.findByRoomId(roomId);
    if (!session) {
      // Create new session (need lessonId from client)
      const lessonId = data.lessonId || 'lesson-1';
      session = await this.multiplayerSessionService.create(roomId, lessonId, [correctUsername]);
    } else {
      // Check if player already exists in session
      if (!session.players.includes(correctUsername)) {
        // Add player to existing session only if not already present
        session = await this.multiplayerSessionService.addPlayer(roomId, correctUsername);
      }
    }
    
    // Get current players from Redis and validate them through PostgreSQL
    const redisPlayers = await this.redisService.getRoomPlayers(roomId);
    console.log('Current players in room (Redis):', redisPlayers);
    
    // Validate players through PostgreSQL to ensure they exist and are correct
    const validatedPlayers = await this.userService.validateAndFilterExistingUsers(redisPlayers);
    console.log('Validated players from PostgreSQL:', validatedPlayers);
    
    // Update Redis to remove any invalid players
    for (const player of redisPlayers) {
      if (!validatedPlayers.includes(player)) {
        await this.redisService.removePlayerFromRoom(roomId, player);
        console.log(`Removed invalid player ${player} from Redis`);
      }
    }
    
    // Update MongoDB to match validated players from PostgreSQL
    if (session) {
      session.players = validatedPlayers;
      await session.save();
      console.log('Updated MongoDB players to match PostgreSQL:', validatedPlayers);
    }
    
    // Notify all players in room with validated players from PostgreSQL
    client.to(roomId).emit('player-joined', validatedPlayers);
    client.emit('room-joined', { roomId, players: validatedPlayers });
    console.log('Sent room-joined event to client');
  }

  @SubscribeMessage('leave-room')
  async handleLeaveRoom(
    @MessageBody() data: { roomId: string; userId: string },
    @ConnectedSocket() client: Socket,
  ) {
    // Получаем правильное имя пользователя из PostgreSQL
    const correctUsername = await this.userService.getCorrectUsernameByOldUserId(data.userId);
    console.log(`Converting old userId ${data.userId} to correct username: ${correctUsername}`);
    
    await this.leaveRoom(client, data.roomId, correctUsername);
  }

  @SubscribeMessage('stroke')
  async handleStroke(
    @MessageBody() stroke: StrokeDto,
    @ConnectedSocket() client: Socket,
  ) {
    // Получаем правильное имя пользователя из PostgreSQL
    const correctUsername = await this.userService.getCorrectUsernameByOldUserId(stroke.userId);
    console.log(`Converting stroke userId ${stroke.userId} to correct username: ${correctUsername}`);
    
    // Validate and process stroke
    const result = await this.drawingService.processStroke(
      correctUsername,
      stroke.lessonId,
      stroke,
    );

    // Add stroke to MongoDB multiplayer session
    const rooms = Array.from(client.rooms);
    for (const room of rooms) {
      if (room !== client.id) {
        // Save stroke to multiplayer session with correct username
        await this.multiplayerSessionService.addStroke(room, {
          ...stroke,
          userId: correctUsername, // Use correct username
          validation: result,
        });

        // Broadcast to all players in the same room
        client.to(room).emit('stroke-received', {
          ...stroke,
          userId: correctUsername, // Use correct username
          validation: result,
        });
      }
    }
  }

  @SubscribeMessage('get-room-history')
  async handleGetRoomHistory(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId } = data;
    const session = await this.multiplayerSessionService.findByRoomId(roomId);
    
    if (session) {
      client.emit('room-history', session.strokes);
    }
  }

  @SubscribeMessage('get-room-players')
  async handleGetRoomPlayers(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId } = data;
    
    // Get players from Redis and validate them through PostgreSQL
    const redisPlayers = await this.redisService.getRoomPlayers(roomId);
    const validatedPlayers = await this.userService.validateAndFilterExistingUsers(redisPlayers);
    
    // Get full user information from PostgreSQL
    const playersInfo = await this.userService.getUsersByUsernames(validatedPlayers);
    
    client.emit('room-players', {
      players: validatedPlayers,
      playersInfo: playersInfo
    });
  }

  @SubscribeMessage('clear-room')
  async handleClearRoom(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { roomId } = data;
    const session = await this.multiplayerSessionService.findByRoomId(roomId);
    
    if (session) {
      // Clear strokes from session
      session.strokes = [];
      await this.multiplayerSessionService.addStroke(roomId, null); // This will clear strokes
      
      // Notify all players
      client.to(roomId).emit('room-cleared');
    }
  }

  private async leaveRoom(client: Socket, roomId: string, correctUsername?: string) {
    await client.leave(roomId);
    
    // Get all players from Redis and validate them through PostgreSQL
    const redisPlayers = await this.redisService.getRoomPlayers(roomId);
    console.log('Players before disconnect (Redis):', redisPlayers);
    
    if (correctUsername && redisPlayers.includes(correctUsername)) {
      // Remove specific player by correct username
      await this.redisService.removePlayerFromRoom(roomId, correctUsername);
      
      // Update MongoDB session
      await this.multiplayerSessionService.removePlayer(roomId, correctUsername);
      
      // Get remaining players and validate them through PostgreSQL
      const remainingRedisPlayers = await this.redisService.getRoomPlayers(roomId);
      const validatedRemainingPlayers = await this.userService.validateAndFilterExistingUsers(remainingRedisPlayers);
      console.log('Players after disconnect (validated):', validatedRemainingPlayers);
      
      client.to(roomId).emit('player-left', validatedRemainingPlayers);
      
      // If no players left, end the session
      if (validatedRemainingPlayers.length === 0) {
        await this.multiplayerSessionService.endSession(roomId);
      }
    } else if (redisPlayers.length > 0) {
      // Fallback: Remove the last connected player (this is a workaround since we don't have userId in disconnect)
      const lastPlayer = redisPlayers[redisPlayers.length - 1];
      await this.redisService.removePlayerFromRoom(roomId, lastPlayer);
      
      // Update MongoDB session
      await this.multiplayerSessionService.removePlayer(roomId, lastPlayer);
      
      // Get remaining players and validate them through PostgreSQL
      const remainingRedisPlayers = await this.redisService.getRoomPlayers(roomId);
      const validatedRemainingPlayers = await this.userService.validateAndFilterExistingUsers(remainingRedisPlayers);
      console.log('Players after disconnect (validated):', validatedRemainingPlayers);
      
      client.to(roomId).emit('player-left', validatedRemainingPlayers);
      
      // If no players left, end the session
      if (validatedRemainingPlayers.length === 0) {
        await this.multiplayerSessionService.endSession(roomId);
      }
    }
  }
}
