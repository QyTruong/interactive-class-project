import { Injectable } from "@nestjs/common";
import { RedisService } from "./redis.service";
import { EVENTS } from "./events.constant";


@Injectable()
export class QuizService {
    constructor(private readonly redisService: RedisService){}

    async processAnswer(sessionCode: string, participantId: number, choiceId: number){
        const isCorrect = true;
        const score = isCorrect ? 100 : 0;

        const payload = {
            sessionCode,
            participantId,
            isCorrect,
            score,
            timestamp: Date.now()
        }

        await this.redisService.publish(EVENTS.ANSWER_EVALUATED, payload);

        return { message: 'Submitted' }
    }

}