import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1785169296813 implements MigrationInterface {
    name = 'Migration1785169296813'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`presentation_item\` DROP FOREIGN KEY \`FK_15ccc8765f664ef89048b645648\``);
        await queryRunner.query(`ALTER TABLE \`presentation_item\` ADD CONSTRAINT \`FK_15ccc8765f664ef89048b645648\` FOREIGN KEY (\`itemId\`) REFERENCES \`item\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`presentation_item\` DROP FOREIGN KEY \`FK_15ccc8765f664ef89048b645648\``);
        await queryRunner.query(`ALTER TABLE \`presentation_item\` ADD CONSTRAINT \`FK_15ccc8765f664ef89048b645648\` FOREIGN KEY (\`itemId\`) REFERENCES \`item\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
