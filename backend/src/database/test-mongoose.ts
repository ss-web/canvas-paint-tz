import { config } from 'dotenv';

// Load environment variables first
config();

import { MongooseModule } from '@nestjs/mongoose';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { StrokeService } from '../mongodb/stroke.service';
import { MultiplayerSessionService } from '../mongodb/multiplayer-session.service';

async function testMongooseConnection() {
  console.log('🔍 Testing Mongoose connection (as in application)...');
  
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('❌ MONGODB_URI not set in environment variables');
    console.error('Please check your .env file or set MONGODB_URI environment variable');
    process.exit(1);
  }
  
  console.log('MongoDB URI:', mongoUri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@'));

  let app: any = null;

  try {
    // Create NestJS application
    console.log('⏳ Creating NestJS application...');
    app = await NestFactory.createApplicationContext(AppModule, {
      logger: ['error', 'warn', 'log'],
    });

    console.log('✅ NestJS application created successfully');

    // Get services
    const strokeService = app.get(StrokeService);
    const sessionService = app.get(MultiplayerSessionService);

    console.log('✅ Services injected successfully');

    // Test StrokeService
    console.log('\n📝 Testing StrokeService...');
    
    const testStroke = {
      id: 'test-stroke-' + Date.now(),
      points: [10, 20, 30, 40],
      type: 'line',
      stepId: 'step-1',
      userId: 'test-user',
      lessonId: 'lesson-1',
      timestamp: Date.now(),
      color: '#000000',
      strokeWidth: 2,
    };

    console.log('⏳ Creating test stroke...');
    const createdStroke = await strokeService.create(testStroke);
    console.log('✅ Stroke created:', createdStroke.id);

    console.log('⏳ Finding stroke by user and lesson...');
    const foundStrokes = await strokeService.findByUserAndLesson('test-user', 'lesson-1');
    console.log('✅ Found strokes:', foundStrokes.length);

    console.log('⏳ Deleting test stroke...');
    await strokeService.delete(createdStroke._id.toString());
    console.log('✅ Test stroke deleted');

    // Test MultiplayerSessionService
    console.log('\n🎮 Testing MultiplayerSessionService...');
    
    const testRoomId = 'test-room-' + Date.now();
    const testLessonId = 'lesson-1';
    const testPlayers = ['player1', 'player2'];

    console.log('⏳ Creating test session...');
    const createdSession = await sessionService.create(testRoomId, testLessonId, testPlayers);
    console.log('✅ Session created:', createdSession.roomId);

    console.log('⏳ Adding player to session...');
    const updatedSession = await sessionService.addPlayer(testRoomId, 'player3');
    console.log('✅ Player added, total players:', updatedSession.players.length);

    console.log('⏳ Adding stroke to session...');
    const sessionWithStroke = await sessionService.addStroke(testRoomId, {
      id: 'session-stroke-1',
      points: [50, 60, 70, 80],
      type: 'line',
      stepId: 'step-2',
      userId: 'player1',
      lessonId: testLessonId,
      timestamp: Date.now(),
    });
    console.log('✅ Stroke added to session, total strokes:', sessionWithStroke.strokes.length);

    console.log('⏳ Finding session by room ID...');
    const foundSession = await sessionService.findByRoomId(testRoomId);
    console.log('✅ Session found:', foundSession.roomId);

    console.log('⏳ Ending session...');
    await sessionService.endSession(testRoomId);
    console.log('✅ Session ended');

    console.log('\n🎉 All Mongoose tests passed successfully!');

  } catch (error) {
    console.error('❌ Mongoose connection test failed:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Stack trace:', error.stack);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.error('\n💡 Possible solutions:');
      console.error('1. Make sure MongoDB is running');
      console.error('2. Check if the port 27017 is open');
      console.error('3. Verify the MONGODB_URI is correct');
    } else if (error.message.includes('ENOTFOUND')) {
      console.error('\n💡 Possible solutions:');
      console.error('1. Check if the hostname in MONGODB_URI is correct');
      console.error('2. If using Docker, make sure the container name is correct');
    } else if (error.message.includes('Authentication failed')) {
      console.error('\n💡 Possible solutions:');
      console.error('1. Check username and password in MONGODB_URI');
      console.error('2. Verify the database name is correct');
      console.error('3. Check if the user has proper permissions');
    }
    
    process.exit(1);
  } finally {
    if (app) {
      await app.close();
      console.log('🔌 Application closed');
    }
  }
}

// Run the test
testMongooseConnection();
