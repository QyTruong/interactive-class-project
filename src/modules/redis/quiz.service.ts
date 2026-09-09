import { Injectable } from "@nestjs/common";
import { RedisService } from "./redis.service";
import { EVENTS } from "./events.constant";
import { ChoiceService } from "../choice/choice.service";


@Injectable()
export class QuizService {
    constructor(
        private readonly redisService: RedisService,
        private readonly choiceService: ChoiceService
    ){}

    async processAnswer(sessionCode: string, participantId: number, choiceId: number, questionId: number, quizId: number){
        // const correctAnswerRedisKey = `session:${sessionCode}:correct_answer`;
        // const correctChoiceId = await this.redisService.get<number>(correctAnswerRedisKey)

        const correctChoice = await this.choiceService.getCorrectChoice(questionId);

        if (correctChoice === null) {
            return;
        }
        
        let isCorrect = Number(choiceId) === Number(correctChoice.id);

        const score = isCorrect ? 100 : 0;

        const payload = { 
            sessionCode: sessionCode, 
            quizId: quizId, 
            participantId: participantId, 
            score: score, 
            timeSubmiting: Date.now()
        }

        await this.redisService.publish(EVENTS.ANSWER_EVALUATED, payload);

        return { correctChoice: correctChoice.id, isCorrect: isCorrect }
    }

}