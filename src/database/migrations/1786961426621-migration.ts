import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1786961426621 implements MigrationInterface {
    name = 'Migration1786961426621'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`participant\` CHANGE \`score\` \`score\` int NOT NULL DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`participant\` CHANGE \`score\` \`score\` int NOT NULL`);
    }

}
