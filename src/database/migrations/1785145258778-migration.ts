import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1785145258778 implements MigrationInterface {
    name = 'Migration1785145258778'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`item\` DROP COLUMN \`title\``);
        await queryRunner.query(`ALTER TABLE \`quiz\` ADD \`title\` varchar(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`slide\` ADD \`title\` varchar(255) NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`slide\` DROP COLUMN \`title\``);
        await queryRunner.query(`ALTER TABLE \`quiz\` DROP COLUMN \`title\``);
        await queryRunner.query(`ALTER TABLE \`item\` ADD \`title\` varchar(255) NOT NULL`);
    }

}
