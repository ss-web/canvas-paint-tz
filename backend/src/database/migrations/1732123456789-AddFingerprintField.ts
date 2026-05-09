import { MigrationInterface, QueryRunner } from "typeorm";

export class AddFingerprintField1732123456789 implements MigrationInterface {
    name = 'AddFingerprintField1732123456789'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "fingerprint" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "UQ_users_fingerprint" UNIQUE ("fingerprint")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "UQ_users_fingerprint"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "fingerprint"`);
    }
}

