import { AppDataSource } from './data-source';

async function testConnection() {
  try {
    console.log('Testing database connection...');
    console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'Set' : 'Not set');
    
    await AppDataSource.initialize();
    console.log('✅ Database connected successfully');
    
    // Test basic query
    const result = await AppDataSource.query('SELECT version()');
    console.log('✅ PostgreSQL version:', result[0].version);
    
    // Check if tables exist
    const tables = await AppDataSource.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    console.log('📋 Existing tables:', tables.map(t => t.table_name));
    
    await AppDataSource.destroy();
    console.log('✅ Connection closed successfully');
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error('Error:', error.message);
    console.error('Code:', error.code);
    console.error('Detail:', error.detail);
    process.exit(1);
  }
}

testConnection();


