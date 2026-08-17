import { Injectable, OnModuleInit } from "@nestjs/common";
import { RedisService } from "./redis.service";
import { EVENTS } from "./events.constant";

@Injectable()
export class RankingService implements OnModuleInit {
    constructor(private readonly redisService: RedisService) {}

    onModuleInit() {
        this.redisService.subscribe(EVENTS.ANSWER_EVALUATED, (message) => {
            
        });
    }

    private async updateScore(payload: any){
        const { sessionId, participantId, score } = payload;

        if (score > 0){

            // Xử lý redis cache leaderboard
            
            

            await this.redisService.publish(EVENTS.LEADERBOARD_UPDATED, { sessionId });
        }
    }
}