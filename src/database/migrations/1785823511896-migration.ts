import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1785823511896 implements MigrationInterface {
    name = 'Migration1785823511896'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`session\` (\`id\` int NOT NULL AUTO_INCREMENT, \`code\` varchar(10) NOT NULL, \`status\` enum ('LIVE', 'ENDED') NOT NULL DEFAULT 'LIVE', \`currentPosition\` int NOT NULL DEFAULT '1', \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`presentationId\` int NOT NULL, UNIQUE INDEX \`IDX_9e936c847599908e68dad09b76\` (\`code\`), UNIQUE INDEX \`IDX_54a5b8c7d6ac76408ef7159882\` (\`presentationId\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`session\` ADD CONSTRAINT \`FK_54a5b8c7d6ac76408ef71598828\` FOREIGN KEY (\`presentationId\`) REFERENCES \`presentation\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`session\` DROP FOREIGN KEY \`FK_54a5b8c7d6ac76408ef71598828\``);
        await queryRunner.query(`DROP INDEX \`IDX_54a5b8c7d6ac76408ef7159882\` ON \`session\``);
        await queryRunner.query(`DROP INDEX \`IDX_9e936c847599908e68dad09b76\` ON \`session\``);
        await queryRunner.query(`DROP TABLE \`session\``);
    }

}
