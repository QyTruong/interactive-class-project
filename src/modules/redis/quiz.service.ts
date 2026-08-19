import { Injectable } from "@nestjs/common";
import { RedisService } from "./redis.service";
import { EVENTS } from "./events.constant";


@Injectable()
export class QuizService {
    constructor(private readonly redisService: RedisService){}

    async processAnswer(sessionCode: string, participantId: number, choiceId: number){
        const correctAnswerRedisKey = `session:${sessionCode}:correct_answer`;
        const correctChoiceId = await this.redisService.get<number>(correctAnswerRedisKey)

        if (correctChoiceId === null || correctChoiceId === undefined) {
            return { message: 'Invalid Question', isCorrect: false, score: 0 };
        }

        console.log(`User ${participantId} chọn: ${choiceId} | Đáp án hệ thống: ${correctChoiceId}`);
        
        let isCorrect = Number(choiceId) === Number(correctChoiceId);

        const score = isCorrect ? 100 : 0;

        const payload = { sessionCode, participantId, isCorrect, score, timestamp: Date.now() }

        await this.redisService.publish(EVENTS.ANSWER_EVALUATED, payload);

        return { message: 'Submitted', isCorrect, score }
    }

}