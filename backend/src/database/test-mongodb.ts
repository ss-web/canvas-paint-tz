import { MongoClient } from 'mongodb';
import { config } from 'dotenv';

config();

async function testMongoConnection() {
  const mongoUri = process.env.MONGODB_URI;
  
  if (!mongoUri) {
    console.error('❌ MONGODB_URI not set in environment variables');
    process.exit(1);
  }

  console.log('🔍 Testing MongoDB connection...');
  console.log('MongoDB URI:', mongoUri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')); // Mask credentials

  let client: MongoClient | null = null;

  try {
    // Create MongoDB client
    client = new MongoClient(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 5000,
    });

    // Connect to MongoDB
    console.log('⏳ Connecting to MongoDB...');
    await client.connect();
    console.log('✅ Successfully connected to MongoDB');

    // Test database operations
    const db = client.db();
    console.log('📊 Database name:', db.databaseName);

    // Test collections
    const collections = await db.listCollections().toArray();
    console.log('📋 Existing collections:', collections.map(c => c.name));

    // Test write operation
    const testCollection = db.collection('connection_test');
    const testDoc = {
      test: true,
      timestamp: new Date(),
      message: 'MongoDB connection test successful'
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

    console.log('\n🎉 All MongoDB tests passed successfully!');

  } catch (error) {
    console.error('❌ MongoDB connection failed:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Possible solutions:');
      console.error('1. Make sure MongoDB is running');
      console.error('2. Check if the port 27017 is open');
      console.error('3. Verify the MONGODB_URI is correct');
    } else if (error.code === 'ENOTFOUND') {
      console.error('\n💡 Possible solutions:');
      console.error('1. Check if the hostname in MONGODB_URI is correct');
      console.error('2. If using Docker, make sure the container name is correct');
    } else if (error.code === 'EAUTH') {
      console.error('\n💡 Possible solutions:');
      console.error('1. Check username and password in MONGODB_URI');
      console.error('2. Verify the database name is correct');
      console.error('3. Check if the user has proper permissions');
    }
    
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('🔌 MongoDB connection closed');
    }
  }
}

// Run the test
testMongoConnection();


