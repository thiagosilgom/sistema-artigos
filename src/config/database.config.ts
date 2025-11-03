import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { config } from 'dotenv';
import { User } from '../entities/user.entity';
import { Article } from '../entities/article.entity';
import { Permission } from '../entities/permission.entity';

config();

const isProduction = process.env.NODE_ENV === 'production';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'sistema_artigos',
  entities: [User, Article, Permission],
  migrations: isProduction
    ? ['dist/migrations/*.js']
    : ['src/migrations/*{.ts,.js}'],
  synchronize: false,
  logging: false,
};
