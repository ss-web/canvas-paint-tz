import { config } from 'dotenv';

config();

console.log('🔍 Environment Variables Check:');
console.log('================================');

const requiredVars = [
  'DATABASE_URL',
  'MONGODB_URI',
  'REDIS_HOST',
  'REDIS_PORT',
  'FRONTEND_URL',
  'NODE_ENV',
  'PORT'
];

requiredVars.forEach(varName => {
  const value = process.env[varName];
  if (value) {
    // Mask sensitive data
    if (varName.includes('URL') || varName.includes('URI')) {
      const masked = value.replace(/(:\/\/[^:]+:)[^@]+(@)/, '$1***$2');
      console.log(`✅ ${varName}: ${masked}`);
    } else {
      console.log(`✅ ${varName}: ${value}`);
    }
  } else {
    console.log(`❌ ${varName}: NOT SET`);
  }
});

console.log('\n📋 Expected format:');
console.log('DATABASE_URL=postgresql://username:password@localhost:5432/database_name');
console.log('MONGODB_URI=mongodb://localhost:27017/database_name');
console.log('REDIS_HOST=localhost');
console.log('REDIS_PORT=6379');
console.log('FRONTEND_URL=http://localhost:3000');
console.log('NODE_ENV=development');
console.log('PORT=3001');


