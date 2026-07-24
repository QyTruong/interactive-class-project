import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfigModule } from './config/app/appConfig.module';
import { DatabaseModule } from './database/database.module';
import { UserModule } from './modules/user/user.module';
import { ClassroomModule } from './modules/classroom/classroom.module';
import { AuthModule } from './auth/auth.module';



@Module({
  imports: [
    AppConfigModule,
    DatabaseModule,
    UserModule,
    ClassroomModule,
    AuthModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
