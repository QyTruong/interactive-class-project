import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1785140085829 implements MigrationInterface {
    name = 'Migration1785140085829'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`presentation_item\` (\`id\` int NOT NULL AUTO_INCREMENT, \`position\` int NOT NULL, \`presentationId\` int NOT NULL, \`itemId\` int NOT NULL, UNIQUE INDEX \`IDX_f0e78cc6121003b524b46c6dd4\` (\`presentationId\`, \`position\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`item\` (\`id\` int NOT NULL AUTO_INCREMENT, \`title\` varchar(255) NOT NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`ownerId\` int NOT NULL, INDEX \`IDX_3b030ef7f2840a721547a3c492\` (\`ownerId\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`quiz\` (\`id\` int NOT NULL, \`timeLimit\` int NOT NULL, \`description\` text NULL, \`shuffleQuestions\` tinyint NOT NULL DEFAULT 0, \`shuffleChoices\` tinyint NOT NULL DEFAULT 0, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`question\` (\`id\` int NOT NULL AUTO_INCREMENT, \`content\` text NOT NULL, \`position\` int NOT NULL, \`imageUrl\` varchar(255) NULL, \`quizId\` int NOT NULL, INDEX \`IDX_4959a4225f25d923111e54c7cd\` (\`quizId\`), UNIQUE INDEX \`IDX_5798da522296dbf3dace441a24\` (\`quizId\`, \`position\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`choice\` (\`id\` int NOT NULL AUTO_INCREMENT, \`content\` varchar(255) NOT NULL, \`isCorrect\` tinyint NOT NULL DEFAULT 0, \`questionId\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`slide\` (\`id\` int NOT NULL, \`content\` json NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`presentation_item\` ADD CONSTRAINT \`FK_04278f99cfc203c4af6e6aee8db\` FOREIGN KEY (\`presentationId\`) REFERENCES \`presentation\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`presentation_item\` ADD CONSTRAINT \`FK_15ccc8765f664ef89048b645648\` FOREIGN KEY (\`itemId\`) REFERENCES \`item\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`item\` ADD CONSTRAINT \`FK_3b030ef7f2840a721547a3c492e\` FOREIGN KEY (\`ownerId\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`quiz\` ADD CONSTRAINT \`FK_422d974e7217414e029b3e641d0\` FOREIGN KEY (\`id\`) REFERENCES \`item\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`question\` ADD CONSTRAINT \`FK_4959a4225f25d923111e54c7cd2\` FOREIGN KEY (\`quizId\`) REFERENCES \`quiz\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`choice\` ADD CONSTRAINT \`FK_5cc8f4862acc8b7b956be1be204\` FOREIGN KEY (\`questionId\`) REFERENCES \`question\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`slide\` ADD CONSTRAINT \`FK_61701f20afc899f757f86da067b\` FOREIGN KEY (\`id\`) REFERENCES \`item\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`slide\` DROP FOREIGN KEY \`FK_61701f20afc899f757f86da067b\``);
        await queryRunner.query(`ALTER TABLE \`choice\` DROP FOREIGN KEY \`FK_5cc8f4862acc8b7b956be1be204\``);
        await queryRunner.query(`ALTER TABLE \`question\` DROP FOREIGN KEY \`FK_4959a4225f25d923111e54c7cd2\``);
        await queryRunner.query(`ALTER TABLE \`quiz\` DROP FOREIGN KEY \`FK_422d974e7217414e029b3e641d0\``);
        await queryRunner.query(`ALTER TABLE \`item\` DROP FOREIGN KEY \`FK_3b030ef7f2840a721547a3c492e\``);
        await queryRunner.query(`ALTER TABLE \`presentation_item\` DROP FOREIGN KEY \`FK_15ccc8765f664ef89048b645648\``);
        await queryRunner.query(`ALTER TABLE \`presentation_item\` DROP FOREIGN KEY \`FK_04278f99cfc203c4af6e6aee8db\``);
        await queryRunner.query(`DROP TABLE \`slide\``);
        await queryRunner.query(`DROP TABLE \`choice\``);
        await queryRunner.query(`DROP INDEX \`IDX_5798da522296dbf3dace441a24\` ON \`question\``);
        await queryRunner.query(`DROP INDEX \`IDX_4959a4225f25d923111e54c7cd\` ON \`question\``);
        await queryRunner.query(`DROP TABLE \`question\``);
        await queryRunner.query(`DROP TABLE \`quiz\``);
        await queryRunner.query(`DROP INDEX \`IDX_3b030ef7f2840a721547a3c492\` ON \`item\``);
        await queryRunner.query(`DROP TABLE \`item\``);
        await queryRunner.query(`DROP INDEX \`IDX_f0e78cc6121003b524b46c6dd4\` ON \`presentation_item\``);
        await queryRunner.query(`DROP TABLE \`presentation_item\``);
    }

}
