import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import appConfig from "./app.config";
import databaseConfig from "../database/database.config";

const environment = process.env.NODE_ENV || 'development';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: [
                `.env.${environment}.local`,
                `.env.${environment}`,
                '.env',
            ],
            load: [appConfig, databaseConfig],
        }),
    ],
    exports: [ConfigModule],
})

export class AppConfigModule {}