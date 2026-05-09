import { Controller, Get, Post, Body, Param, Put, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UserService } from './user.service';
import { User } from './entities/user.entity';

@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  async createUser(@Body() createUserDto: { username: string }): Promise<User> {
    return this.userService.create(createUserDto.username);
  }

  @Get(':username')
  @ApiOperation({ summary: 'Get user by username' })
  @ApiResponse({ status: 200, description: 'User found' })
  async getUserByUsername(@Param('username') username: string): Promise<User> {
    return this.userService.findByUsername(username);
  }

  @Get('id/:id')
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiResponse({ status: 200, description: 'User found' })
  async getUserById(@Param('id') id: string): Promise<User> {
    return this.userService.findById(id);
  }

  @Put(':id/score')
  @ApiOperation({ summary: 'Update user score' })
  @ApiResponse({ status: 200, description: 'Score updated successfully' })
  async updateScore(
    @Param('id') id: string,
    @Body() updateScoreDto: { score: number },
  ): Promise<User> {
    return this.userService.updateScore(id, updateScoreDto.score);
  }

  @Put(':id/complete-lesson')
  @ApiOperation({ summary: 'Mark lesson as completed' })
  @ApiResponse({ status: 200, description: 'Lesson marked as completed' })
  async completeLesson(@Param('id') id: string): Promise<User> {
    return this.userService.completeLesson(id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({ status: 200, description: 'List of all users' })
  async getAllUsers(): Promise<User[]> {
    return this.userService.findAll();
  }

  @Post('by-ip')
  @ApiOperation({ summary: 'Create or get user by IP address and browser fingerprint' })
  @ApiResponse({ status: 200, description: 'User found or created' })
  async createOrGetUserByIP(@Req() req: any, @Body() body: { browserFingerprint: string }): Promise<User> {
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
    return this.userService.createOrGetByIPAndFingerprint(clientIP, body.browserFingerprint);
  }
}

