import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1785392775711 implements MigrationInterface {
    name = 'Migration1785392775711'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_5798da522296dbf3dace441a24\` ON \`question\``);
        await queryRunner.query(`ALTER TABLE \`question\` DROP COLUMN \`position\``);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`question\` ADD \`position\` int NOT NULL`);
        await queryRunner.query(`CREATE UNIQUE INDEX \`IDX_5798da522296dbf3dace441a24\` ON \`question\` (\`quizId\`, \`position\`)`);
    }

}
