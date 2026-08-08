// import { Injectable } from '@nestjs/common';
// import { ConfigService } from '@nestjs/config';
// import { TypeOrmModuleOptions } from '@nestjs/typeorm';

// @Injectable()
// export class DatabaseConfigService {
//   constructor(private readonly configService: ConfigService) {}

//   get type() {
//     return this.configService.get('database.mysql.type');
//   }
//   get mysqlHost() {
//     return this.configService.get('database.mysql.host');
//   }
//   get mysqlPort() {
//     return this.configService.get('database.mysql.port');
//   }
//   get mysqlUserName() {
//     return this.configService.get('database.mysql.username');
//   }
//   get mysqlPassword() {
//     return this.configService.get('database.mysql.password');
//   }
//   get mysqlDbName() {
//     return this.configService.get('database.mysql.database');
//   }
//   get entities() {
//     return this.configService.get('database.mysql.entities');
//   }
//   get migrations() {
//     return this.configService.get('database.mysql.migrations');
//   }

//   get connections(): TypeOrmModuleOptions {
//     return {
//       type: this.type,
//       host: this.mysqlHost,
//       port: this.mysqlPort,
//       username: this.mysqlUserName,
//       password: this.mysqlPassword,
//       database: this.mysqlDbName,
//       autoLoadEntities: true,
//     }
//   }
// }
