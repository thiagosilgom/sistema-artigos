import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { seedDatabase } from '../config/seed';
import { join } from 'path';

config();

async function runMigrations() {
  const isProduction = process.env.NODE_ENV === 'production';
  
  let entitiesPath: string;
  let migrationsPath: string;

  if (isProduction) {
    entitiesPath = join(__dirname, '../**/*.entity.js');
    migrationsPath = join(__dirname, '../migrations/*.js');
  } else {
    entitiesPath = join(__dirname, '../**/*.entity{.ts,.js}');
    migrationsPath = join(__dirname, '../migrations/*{.ts,.js}');
  }

  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_DATABASE || 'sistema_artigos',
    entities: [entitiesPath],
    migrations: [migrationsPath],
    synchronize: false,
    logging: false,
  });

  try {
    await dataSource.initialize();
    console.log('Database connection established');

    console.log('Running migrations...');
    await dataSource.runMigrations();
    console.log('Migrations completed successfully!');

    console.log('Running seed...');
    await seedDatabase(dataSource);
    console.log('Seed completed successfully!');

    await dataSource.destroy();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error running migrations/seed:', error);
    await dataSource.destroy().catch(() => {});
    process.exit(1);
  }
}

void runMigrations();
