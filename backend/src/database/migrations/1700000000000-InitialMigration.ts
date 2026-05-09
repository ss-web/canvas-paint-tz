import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class InitialMigration1700000000000 implements MigrationInterface {
  name = 'InitialMigration1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create users table
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'username',
            type: 'varchar',
            isUnique: true,
            isNullable: false,
          },
          {
            name: 'totalScore',
            type: 'float',
            default: 0,
          },
          {
            name: 'level',
            type: 'int',
            default: 1,
          },
          {
            name: 'completedLessons',
            type: 'int',
            default: 0,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create lessons table
    await queryRunner.createTable(
      new Table({
        name: 'lessons',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            isPrimary: true,
          },
          {
            name: 'title',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: false,
          },
          {
            name: 'difficulty',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'steps',
            type: 'jsonb',
            isNullable: false,
          },
          {
            name: 'estimatedTime',
            type: 'int',
            default: 0,
          },
          {
            name: 'isActive',
            type: 'boolean',
            default: true,
          },
          {
            name: 'order',
            type: 'int',
            default: 0,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create user_progress table
    await queryRunner.createTable(
      new Table({
        name: 'user_progress',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'userId',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'lessonId',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'accuracyScores',
            type: 'jsonb',
            isNullable: false,
          },
          {
            name: 'totalScore',
            type: 'float',
            default: 0,
          },
          {
            name: 'currentStep',
            type: 'int',
            default: 0,
          },
          {
            name: 'isCompleted',
            type: 'boolean',
            default: false,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create drawing_sessions table
    await queryRunner.createTable(
      new Table({
        name: 'drawing_sessions',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'userId',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'lessonId',
            type: 'varchar',
            isNullable: false,
          },
          {
            name: 'strokes',
            type: 'jsonb',
            isNullable: false,
          },
          {
            name: 'isCompleted',
            type: 'boolean',
            default: false,
          },
          {
            name: 'totalAccuracy',
            type: 'float',
            default: 0,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Add foreign key constraints
    await queryRunner.query(`
      ALTER TABLE "user_progress" 
      ADD CONSTRAINT "FK_user_progress_user" 
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "user_progress" 
      ADD CONSTRAINT "FK_user_progress_lesson" 
      FOREIGN KEY ("lessonId") REFERENCES "lessons"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "drawing_sessions" 
      ADD CONSTRAINT "FK_drawing_sessions_user" 
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "drawing_sessions" 
      ADD CONSTRAINT "FK_drawing_sessions_lesson" 
      FOREIGN KEY ("lessonId") REFERENCES "lessons"("id") ON DELETE CASCADE
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key constraints
    await queryRunner.query(`ALTER TABLE "drawing_sessions" DROP CONSTRAINT "FK_drawing_sessions_lesson"`);
    await queryRunner.query(`ALTER TABLE "drawing_sessions" DROP CONSTRAINT "FK_drawing_sessions_user"`);
    await queryRunner.query(`ALTER TABLE "user_progress" DROP CONSTRAINT "FK_user_progress_lesson"`);
    await queryRunner.query(`ALTER TABLE "user_progress" DROP CONSTRAINT "FK_user_progress_user"`);

    // Drop tables
    await queryRunner.dropTable('drawing_sessions');
    await queryRunner.dropTable('user_progress');
    await queryRunner.dropTable('lessons');
    await queryRunner.dropTable('users');
  }
}