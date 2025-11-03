import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialMigration1712345678901 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "permissions" (
        "name" varchar PRIMARY KEY,
        "description" varchar NOT NULL,
        "canManageUsers" boolean NOT NULL DEFAULT false,
        "canReadUsers" boolean NOT NULL DEFAULT false,
        "canManageArticles" boolean NOT NULL DEFAULT false,
        "canReadArticles" boolean NOT NULL DEFAULT false
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "users" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "name" varchar NOT NULL,
        "email" varchar UNIQUE NOT NULL,
        "password" varchar NOT NULL,
        "permissionName" varchar NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        FOREIGN KEY ("permissionName") REFERENCES "permissions"("name") ON DELETE RESTRICT
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "articles" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "title" varchar NOT NULL,
        "content" text NOT NULL,
        "authorId" uuid NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      INSERT INTO "permissions" ("name", "description", "canManageUsers", "canReadUsers", "canManageArticles", "canReadArticles")
      VALUES
        ('admin', 'Permissão para administrar artigos e usuários', true, true, true, true),
        ('editor', 'Permissão para administrar artigos', false, false, true, true),
        ('reader', 'Permissão para apenas ler artigos', false, false, false, true)
      ON CONFLICT DO NOTHING
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "articles"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "permissions"`);
  }
}
