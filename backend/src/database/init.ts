import { AppDataSource } from './data-source';

async function init() {
  try {
    console.log('Initializing database connection...');
    await AppDataSource.initialize();
    console.log('Database connected successfully');

    console.log('Running migrations...');
    await AppDataSource.runMigrations();
    console.log('Migrations completed successfully');

    console.log('Database initialization completed!');
  } catch (error) {
    console.error('Error during database initialization:', error);
    process.exit(1);
  } finally {
    await AppDataSource.destroy();
    console.log('Database connection closed');
  }
}

init();


