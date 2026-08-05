import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1785944392171 implements MigrationInterface {
    name = 'Migration1785944392171'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`session\` DROP FOREIGN KEY \`FK_7f1f0a5e9d1d\``);
        await queryRunner.query(`ALTER TABLE \`session\` DROP COLUMN \`currentPosition\``);
        await queryRunner.query(`ALTER TABLE \`session\` ADD \`indexh\` int NOT NULL DEFAULT '1'`);
        await queryRunner.query(`ALTER TABLE \`session\` ADD \`indexv\` int NOT NULL DEFAULT '1'`);
        await queryRunner.query(`ALTER TABLE \`session\` ADD CONSTRAINT \`FK_54a5b8c7d6ac76408ef71598828\` FOREIGN KEY (\`presentationId\`) REFERENCES \`presentation\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`session\` DROP FOREIGN KEY \`FK_54a5b8c7d6ac76408ef71598828\``);
        await queryRunner.query(`ALTER TABLE \`session\` DROP COLUMN \`indexv\``);
        await queryRunner.query(`ALTER TABLE \`session\` DROP COLUMN \`indexh\``);
        await queryRunner.query(`ALTER TABLE \`session\` ADD \`currentPosition\` int NOT NULL DEFAULT '1'`);
        await queryRunner.query(`ALTER TABLE \`session\` ADD CONSTRAINT \`FK_7f1f0a5e9d1d\` FOREIGN KEY (\`presentationId\`) REFERENCES \`presentation\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
