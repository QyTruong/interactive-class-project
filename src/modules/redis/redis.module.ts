import { Global, Module } from '@nestjs/common';
import { RedisService } from './redis.service';
import { QuizService } from './quiz.service';
import { RankingService } from './ranking.service';


@Global()
@Module({
  providers: [RedisService, QuizService, RankingService],
  exports: [RedisService, QuizService, RankingService],
})
export class RedisModule {}