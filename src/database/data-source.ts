import path, { join } from "path";
import "reflect-metadata";
import { config } from 'dotenv';
import { DataSource } from "typeorm";

const envFile = process.env.NODE_ENV ? `.env.${process.env.NODE_ENV}` : '.env.development';
config({ path: path.resolve(process.cwd(), envFile) });

const dataSource = new DataSource({
    type: "mysql",
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT) || 3306,
    username: process.env.MYSQL_USERNAME,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DB_NAME,
    entities: [join(__dirname, '/../**/*.entity{.ts,.js}')],
    migrations: [join(__dirname, '/migrations/*.js')],
    synchronize: false,
});

export default dataSource;