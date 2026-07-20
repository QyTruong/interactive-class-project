import { Global, Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import appConfig from "./app.config";
import { AppConfigService } from "./appConfig.service";
import Joi from "joi";

@Global()
@Module({
    imports: [
        ConfigModule.forRoot({
            load: [appConfig],
            validationSchema: Joi.object({
                APP_ENV: Joi.string().required(),
                APP_PORT: Joi.number().required(),
            }),
        }),
    ],
    providers: [ConfigService, AppConfigService],
    exports: [ConfigService, AppConfigService],
})

export class AppConfigModule {}