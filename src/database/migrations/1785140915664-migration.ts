import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1785140915664 implements MigrationInterface {
    name = 'Migration1785140915664'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`item\` ADD \`type\` enum ('SLIDE', 'QUIZ') NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`slide\` ADD \`layout\` enum ('TITLE_CONTENT', 'TITLE_IMAGE', 'TITLE_IMAGE_CONTENT', 'IMAGE_ONLY') NOT NULL DEFAULT 'TITLE_IMAGE_CONTENT'`);
        await queryRunner.query(`ALTER TABLE \`slide\` ADD \`imageUrl\` varchar(255) NULL`);
        await queryRunner.query(`ALTER TABLE \`slide\` ADD \`backgroundUrl\` varchar(255) NULL`);
        await queryRunner.query(`ALTER TABLE \`slide\` DROP COLUMN \`content\``);
        await queryRunner.query(`ALTER TABLE \`slide\` ADD \`content\` text NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`slide\` DROP COLUMN \`content\``);
        await queryRunner.query(`ALTER TABLE \`slide\` ADD \`content\` json NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`slide\` DROP COLUMN \`backgroundUrl\``);
        await queryRunner.query(`ALTER TABLE \`slide\` DROP COLUMN \`imageUrl\``);
        await queryRunner.query(`ALTER TABLE \`slide\` DROP COLUMN \`layout\``);
        await queryRunner.query(`ALTER TABLE \`item\` DROP COLUMN \`type\``);
    }

}
