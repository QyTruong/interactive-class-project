import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1785907759005 implements MigrationInterface {
    name = 'Migration1785907759005'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE \`session\`
            DROP FOREIGN KEY \`FK_54a5b8c7d6ac76408ef71598828\`
        `);
    
        await queryRunner.query(`
            DROP INDEX \`IDX_54a5b8c7d6ac76408ef7159882\`
            ON \`session\`
        `);
    
        await queryRunner.query(`
            ALTER TABLE \`session\`
            ADD CONSTRAINT \`FK_7f1f0a5e9d1d\`
            FOREIGN KEY (\`presentationId\`)
            REFERENCES \`presentation\`(\`id\`)
            ON DELETE CASCADE
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE \`session\`
            DROP FOREIGN KEY \`FK_54a5b8c7d6ac76408ef71598828\`
        `);

        await queryRunner.query(`
            CREATE UNIQUE INDEX \`IDX_54a5b8c7d6ac76408ef7159882\`
            ON \`session\` (\`presentationId\`)
        `);

        await queryRunner.query(`
            ALTER TABLE \`session\`
            ADD CONSTRAINT \`FK_54a5b8c7d6ac76408ef71598828\`
            FOREIGN KEY (\`presentationId\`)
            REFERENCES \`presentation\`(\`id\`)
            ON DELETE CASCADE
        `);
    }

}
