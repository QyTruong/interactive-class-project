import { registerAs } from "@nestjs/config";


export default registerAs('database.mysql', () => ({
    type: 'mysql',
    host: process.env.MYSQL_HOST,
    port: process.env.MYSQL_PORT,
    username: process.env.MYSQL_USERNAME,
    password: process.env.MYSQL_PASSWORD,
    dbName: process.env.MYSQL_DB_NAME,
    entities: ['dist/**/*.entity.{js, ts}'],
    migrations: ['dist/database/migrations'],
}))