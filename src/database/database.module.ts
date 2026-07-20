import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseConfigModule } from 'src/config/database/databaseConfig.module';
import { DatabaseConfigService } from 'src/config/database/databaseConfig.service';


@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            inject: [DatabaseConfigService],
            imports: [DatabaseConfigModule],
            useFactory: (configService: DatabaseConfigService) => {
                return configService.connections;
            }
        })
    ],
})

export class DatabaseModule {}