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
    }

    // HÀM PUBLIC MỚI: Dùng cho cả Gateway và updateScore
    public async getLeaderboard(sessionCode: string, limit = 10) {
        const leaderboardKey = `session:${sessionCode}:leaderboard`;
        const participantsKey = `session:${sessionCode}:participants`;

        // 1. Lấy dữ liệu từ ZSET
        const topPlayersRaw = await this.redisService.zrevrange(leaderboardKey, 0, limit - 1, 'WITHSCORES');

        const leaderboard: Array<{
            rank: number;
            participantId: number;
            username: string;
            score: number;
        }> = [];

        if (!topPlayersRaw || topPlayersRaw.length === 0) {
            return leaderboard;
        }

        // 2. Format dữ liệu
        for (let i = 0; i < topPlayersRaw.length; i += 2) {
            const pId = topPlayersRaw[i];
            const pScore = Number(topPlayersRaw[i + 1]);

            const participantDataRaw = await this.redisService.hget<any>(participantsKey, pId);
            let username = `Unknown`;
            
            if (participantDataRaw) {
                // Parse JSON an toàn nếu data lưu ở dạng String
                const participantData = typeof participantDataRaw === 'string' 
                    ? JSON.parse(participantDataRaw) 
                    : participantDataRaw;

                if (participantData && participantData.username) {
                    username = participantData.username;
                }
            }

            leaderboard.push({
                rank: (i / 2) + 1,
                participantId: Number(pId),
                username: username,
                score: pScore
            });
        }

        return leaderboard;
    }

    private async updateScore(payload: any) {
        const { sessionCode, participantId, score } = payload;

        if (score > 0) {
            const leaderboardKey = `session:${sessionCode}:leaderboard`;

            // 1. Cộng điểm
            await this.redisService.zincrby(leaderboardKey, score, String(participantId)); 

            // 2. Gọi hàm public ở trên để lấy danh sách đã format
            const leaderboard = await this.getLeaderboard(sessionCode, 10);

            // 3. Publish event
            await this.redisService.publish(EVENTS.LEADERBOARD_UPDATED, { 
                sessionCode, 
                leaderboard 
            });
        }
    }
}