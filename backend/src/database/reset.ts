import { AppDataSource } from './data-source';

async function reset() {
  try {
    console.log('Initializing database connection...');
    await AppDataSource.initialize();
    console.log('Database connected successfully');

    console.log('Dropping all tables...');
    await AppDataSource.dropDatabase();
    console.log('Database dropped successfully');

    console.log('Running migrations...');
    await AppDataSource.runMigrations();
    console.log('Migrations completed successfully');

    console.log('Database reset completed!');
  } catch (error) {
    console.error('Error during database reset:', error);
    process.exit(1);
  } finally {
    await AppDataSource.destroy();
    console.log('Database connection closed');
  }
}

reset();


