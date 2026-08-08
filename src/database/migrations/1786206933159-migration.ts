import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1786206933159 implements MigrationInterface {
    name = 'Migration1786206933159'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`participant\` (\`id\` int NOT NULL AUTO_INCREMENT, \`joinedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`sessionId\` int NULL, \`userId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`participant\` ADD CONSTRAINT \`FK_de61642f3d5c944b17f49246c87\` FOREIGN KEY (\`sessionId\`) REFERENCES \`session\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`participant\` ADD CONSTRAINT \`FK_b915e97dea27ffd1e40c8003b3b\` FOREIGN KEY (\`userId\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`participant\` DROP FOREIGN KEY \`FK_b915e97dea27ffd1e40c8003b3b\``);
        await queryRunner.query(`ALTER TABLE \`participant\` DROP FOREIGN KEY \`FK_de61642f3d5c944b17f49246c87\``);
        await queryRunner.query(`DROP TABLE \`participant\``);
    }

}
