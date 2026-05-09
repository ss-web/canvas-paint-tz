require('dotenv').config();

console.log('🔍 Checking MongoDB environment variables...');
console.log('==========================================');

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('❌ MONGODB_URI is not set');
  console.error('Please set MONGODB_URI in your .env file');
  console.error('Example: MONGODB_URI=mongodb://localhost:27017/canvaspaint');
  process.exit(1);
}

console.log('✅ MONGODB_URI is set');
console.log('URI (masked):', mongoUri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@'));

// Parse URI to check components
try {
  const url = new URL(mongoUri);
  console.log('📊 URI components:');
  console.log('  Protocol:', url.protocol);
  console.log('  Host:', url.hostname);
  console.log('  Port:', url.port || '27017');
  console.log('  Database:', url.pathname.substring(1) || 'default');
  
  if (url.username) {
    console.log('  Username:', url.username);
  }
  
  if (url.password) {
    console.log('  Password: ***');
  }
  
  if (url.search) {
    console.log('  Query params:', url.search);
  }
  
} catch (error) {
  console.error('❌ Invalid MONGODB_URI format:', error.message);
  process.exit(1);
}

console.log('\n🎉 MongoDB environment variables are properly configured!');


