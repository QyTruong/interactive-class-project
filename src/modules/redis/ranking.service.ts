import { Injectable, OnModuleInit } from "@nestjs/common";
import { RedisService } from "./redis.service";
import { EVENTS } from "./events.constant";

@Injectable()
export class RankingService implements OnModuleInit {

    constructor(private readonly redisService: RedisService) {}

    onModuleInit() {
        this.redisService.subscribe(EVENTS.ANSWER_EVALUATED, async (payload) => {
            await this.updateScore(payload);
        });

        this.redisService.subscribe(EVENTS.QUIZ_RESTARTED, async (payload) => {
            await this.handleQuizRestarted(payload);
        }); 
    }

    public async getLeaderboard(sessionCode: string, limit = 10) {
        const leaderboardKey = `session:${sessionCode}:leaderboard`;
        const usersInfoKey = `session:${sessionCode}:users_info`;

        const topPlayers = await this.redisService.zrevrange(leaderboardKey, 0, limit - 1, 'WITHSCORES');

        const leaderboard: Array<{
            rank: number;
            participantId: number;
            username: string;
            score: number;
        }> = [];

        if (!topPlayers || topPlayers.length === 0) {
            return leaderboard;
        }

        for (let i = 0; i < topPlayers.length; i += 2) {
            const pId = topPlayers[i];
            const score = Number(topPlayers[i + 1]);

            const participantData = await this.redisService.hget<{ username?: string }>(usersInfoKey, pId);
            const username = participantData?.username || 'Unknown';

            leaderboard.push({
                rank: (i / 2) + 1,
                participantId: Number(pId),
                username: username,
                score: score
            });
        }

        return leaderboard;
    }

    private async updateScore(payload: any): Promise<void> {
        const { sessionCode, quizId, participantId, score, timeSubmiting } = payload;

        if (score > 0) {
            const leaderboardKey = `session:${sessionCode}:leaderboard`;
            const quizScoreKey = `session:${sessionCode}:quiz:${quizId}:scores`;

            await this.redisService.zincrby(leaderboardKey, score, String(participantId)); 


            if (quizId) {
                await this.redisService.hincrby(quizScoreKey, String(participantId), score);
                
                const sessionQuizzesKey = `session:${sessionCode}:quizzes`;
                await this.redisService.sadd(sessionQuizzesKey, quizId);
            }

            const leaderboard = await this.getLeaderboard(sessionCode, 10);
            
            await this.redisService.publish(EVENTS.LEADERBOARD_UPDATED, { sessionCode, leaderboard });
        }
    }

    private async handleQuizRestarted(payload: any): Promise<void> {
        const { sessionCode, quizId } = payload;
        if (!quizId) 
            return;

        const leaderboardKey = `session:${sessionCode}:leaderboard`;
        const quizScoreKey = `session:${sessionCode}:quiz:${quizId}:scores`;

        const quizScores = await this.redisService.hgetall<string>(quizScoreKey);

        if (quizScores) {
            for (const [pId, scoreStr] of Object.entries(quizScores)) {
                const scoreToSubtract = -Number(scoreStr);
                if (scoreToSubtract !== 0) {
                    await this.redisService.zincrby(leaderboardKey, scoreToSubtract, pId);
                }
            }
        }

        await this.redisService.del(quizScoreKey);

        const leaderboard = await this.getLeaderboard(sessionCode, 10);
        await this.redisService.publish(EVENTS.LEADERBOARD_UPDATED, { sessionCode,  leaderboard  });
    }

    public async calculateTotalScore(sessionCode: string) {
        const sessionQuizzesKey = `session:${sessionCode}:quizzes`;

        const quizIds = await this.redisService.smembers(sessionQuizzesKey);

        const results = new Map<number, number>();

        for (const quizId of quizIds){
            const quizScoreKey = `session:${sessionCode}:quiz:${quizId}:scores`;
            const scores = await this.redisService.hgetall(quizScoreKey);

            if (scores) {
                for (const [userId, score] of Object.entries(scores)){

                    const total = results.get(Number(userId)) || 0;
                    results.set(Number(userId), total + Number(score));
                }
            }
        }

        quizIds.map(async id => await this.redisService.del(`session:${sessionCode}:quiz:${id}:scores`));

        return Array.from(results, ([userId, totalScore]) => ({ userId, totalScore }));
    }
}