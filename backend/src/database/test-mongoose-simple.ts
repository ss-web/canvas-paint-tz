import { config } from 'dotenv';

// Load environment variables first
config();

import mongoose from 'mongoose';

async function testMongooseSimple() {
  console.log('🔍 Testing Mongoose connection (simple)...');
  
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('❌ MONGODB_URI not set in environment variables');
    console.error('Please check your .env file or set MONGODB_URI environment variable');
    process.exit(1);
  }
  
  console.log('MongoDB URI:', mongoUri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@'));

  try {
    // Connect to MongoDB
    console.log('⏳ Connecting to MongoDB...');
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 5000,
    });
    console.log('✅ Successfully connected to MongoDB');

    // Test database operations
    const db = mongoose.connection.db;
    console.log('📊 Database name:', db.databaseName);

    // Test collections
    const collections = await db.listCollections().toArray();
    console.log('📋 Existing collections:', collections.map(c => c.name));

    // Test write operation
    const testCollection = db.collection('mongoose_test');
    const testDoc = {
      test: true,
      timestamp: new Date(),
      message: 'Mongoose connection test successful'
    };

    console.log('⏳ Testing write operation...');
    const insertResult = await testCollection.insertOne(testDoc);
    console.log('✅ Write test successful, document ID:', insertResult.insertedId);

    // Test read operation
    console.log('⏳ Testing read operation...');
    const foundDoc = await testCollection.findOne({ _id: insertResult.insertedId });
    console.log('✅ Read test successful:', foundDoc);

    // Clean up test document
    await testCollection.deleteOne({ _id: insertResult.insertedId });
    console.log('🧹 Test document cleaned up');

    // Test specific collections for our app
    console.log('\n🎨 Testing application collections...');
    
    // Test strokes collection
    const strokesCollection = db.collection('strokes');
    const strokeCount = await strokesCollection.countDocuments();
    console.log(`📝 Strokes collection: ${strokeCount} documents`);

    // Test multiplayer sessions collection
    const sessionsCollection = db.collection('multiplayersessions');
    const sessionCount = await sessionsCollection.countDocuments();
    console.log(`🎮 Multiplayer sessions: ${sessionCount} documents`);

    console.log('\n🎉 All Mongoose tests passed successfully!');

  } catch (error) {
    console.error('❌ Mongoose connection test failed:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    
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
    await mongoose.disconnect();
    console.log('🔌 Mongoose connection closed');
  }
}

// Run the test
testMongooseSimple();


