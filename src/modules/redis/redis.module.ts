import { Global, Module } from '@nestjs/common';
import { RedisService } from './redis.service';
import { QuizService } from './quiz.service';
import { RankingService } from './ranking.service';
import { ChoiceModule } from '../choice/choice.module';


@Global()
@Module({
  imports: [ChoiceModule],
  providers: [RedisService, QuizService, RankingService],
  exports: [RedisService, QuizService, RankingService],
})
export class RedisModule {}