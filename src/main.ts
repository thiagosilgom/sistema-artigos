import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { DataSource } from 'typeorm';
import { setDataSource } from './dto/validators/permission-exists.validator';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const dataSource = app.get(DataSource);
  setDataSource(dataSource);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Sistema de Artigos')
    .setDescription('API para gerenciamento de usuários e artigos')
    .setVersion('1.0')
    .addTag('auth', 'Autenticação')
    .addTag('permissions', 'Listagem de permissões disponíveis')
    .addTag('users', 'Gerenciamento de usuários')
    .addTag('articles', 'Gerenciamento de artigos')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, document);

  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
