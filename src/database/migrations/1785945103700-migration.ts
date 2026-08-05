import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1785945103700 implements MigrationInterface {
    name = 'Migration1785945103700'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`session\` CHANGE \`indexh\` \`indexh\` int NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE \`session\` CHANGE \`indexv\` \`indexv\` int NOT NULL DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`session\` CHANGE \`indexv\` \`indexv\` int NOT NULL DEFAULT '1'`);
        await queryRunner.query(`ALTER TABLE \`session\` CHANGE \`indexh\` \`indexh\` int NOT NULL DEFAULT '1'`);
    }

}
