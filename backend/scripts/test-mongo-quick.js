const { MongoClient } = require('mongodb');
require('dotenv').config();

async function quickMongoTest() {
  const mongoUri = process.env.MONGODB_URI;
  
  if (!mongoUri) {
    console.error('❌ MONGODB_URI not set');
    process.exit(1);
  }

  console.log('🔍 Quick MongoDB test...');
  console.log('URI:', mongoUri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@'));

  let client;
  try {
    client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 3000 });
    await client.connect();
    console.log('✅ Connected to MongoDB');
    
    const db = client.db();
    const collections = await db.listCollections().toArray();
    console.log('📋 Collections:', collections.map(c => c.name));
    
    console.log('🎉 MongoDB is working!');
  } catch (error) {
    console.error('❌ MongoDB test failed:', error.message);
    process.exit(1);
  } finally {
    if (client) await client.close();
  }
}

quickMongoTest();


