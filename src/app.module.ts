import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfigModule } from './config/app/appConfig.module';
import { DatabaseModule } from './database/database.module';
import { UserModule } from './modules/user/user.module';
import { AuthModule } from './auth/auth.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { PresentationModule } from './modules/presentation/presentation.module';
import { ItemModule } from './modules/item/item.module';
import { QuestionModule } from './modules/question/question.module';
import { SessionModule } from './modules/session/session.module';
import { HocuspocusModule } from './modules/hocuspocus/hocuspocus.module';
import { RedisModule } from './modules/redis/redis.module';
import { ChoiceModule } from './modules/choice/choice.module';



@Module({
  imports: [
    AppConfigModule,
    DatabaseModule,
    UserModule,
    AuthModule,
    PresentationModule,
    ItemModule,
    QuestionModule,
    SessionModule,
    CloudinaryModule,
    HocuspocusModule,
    RedisModule,
    ChoiceModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
