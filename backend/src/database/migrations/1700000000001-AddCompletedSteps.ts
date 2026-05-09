import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddCompletedSteps1700000000001 implements MigrationInterface {
  name = 'AddCompletedSteps1700000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'user_progress',
      new TableColumn({
        name: 'completedSteps',
        type: 'jsonb',
        default: "'[]'",
        isNullable: false,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('user_progress', 'completedSteps');
  }
}


