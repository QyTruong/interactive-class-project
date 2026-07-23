import { join } from "path";
import "reflect-metadata";
import * as dotenv from 'dotenv';
import { DataSource } from "typeorm";

dotenv.config({ path: join(process.cwd(), '.env') });

const dataSource = new DataSource({
    type: "mysql",
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT),
    username: process.env.MYSQL_USERNAME,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DB_NAME,
    entities: ['dist/**/*.entity.{.ts,.js}'],
    migrations: ['dist/database/migrations/*.js'],
});

export default dataSource;