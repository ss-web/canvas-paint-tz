import { Controller, Get, Post, Body, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { MultiplayerSessionService } from '../mongodb/multiplayer-session.service';

interface Room {
  id: string;
  name: string;
  playerCount: number;
  maxPlayers: number;
  lessonId: string;
  createdAt: string;
}

@ApiTags('multiplayer')
@Controller('multiplayer')
export class MultiplayerController {
  constructor(private readonly multiplayerSessionService: MultiplayerSessionService) {}

  @Get('rooms')
  @ApiOperation({ summary: 'Get active rooms' })
  @ApiResponse({ status: 200, description: 'List of active rooms' })
  async getActiveRooms(@Query('lessonId') lessonId: string): Promise<Room[]> {
    try {
      console.log('Getting active rooms for lesson:', lessonId);
      const rooms = await this.multiplayerSessionService.getActiveRooms(lessonId);
      console.log('Found rooms:', rooms);
      return rooms;
    } catch (error) {
      console.error('Error getting active rooms:', error);
      return [];
    }
  }

  @Post('rooms')
  @ApiOperation({ summary: 'Create a new room' })
  @ApiResponse({ status: 201, description: 'Room created successfully' })
  async createRoom(@Body() body: { lessonId: string; roomName: string }): Promise<Room> {
    return this.multiplayerSessionService.createRoom(body.lessonId, body.roomName);
  }

  @Get('rooms/:roomId/status')
  @ApiOperation({ summary: 'Get room status' })
  @ApiResponse({ status: 200, description: 'Room status information' })
  async getRoomStatus(@Param('roomId') roomId: string) {
    return this.multiplayerSessionService.getRoomStatus(roomId);
  }

  @Post('rooms/clear')
  @ApiOperation({ summary: 'Clear all rooms' })
  @ApiResponse({ status: 200, description: 'All rooms cleared' })
  async clearAllRooms() {
    return this.multiplayerSessionService.clearAllRooms();
  }
}
