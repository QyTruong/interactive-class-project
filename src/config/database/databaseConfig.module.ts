// import { Module } from "@nestjs/common";
// import { ConfigModule, ConfigService } from "@nestjs/config";
// import databaseConfig from "./database.config";
// import Joi from "joi";
// import { DatabaseConfigService } from "./databaseConfig.service";


// @Module({
//     imports: [
//         ConfigModule.forRoot({
//             load: [databaseConfig],
//             validationSchema: Joi.object({
//                 MYSQL_DB_NAME: Joi.string().required(),
//                 MYSQL_HOST: Joi.string().required(),
//                 MYSQL_PORT: Joi.number().required(),
//                 MYSQL_USERNAME: Joi.string().required(),
//                 MYSQL_PASSWORD: Joi.string(),
//             })
//         })
//     ],
//     providers: [ConfigService, DatabaseConfigService],
//     exports: [ConfigService, DatabaseConfigService],
// })
// export class DatabaseConfigModule {}