import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Participant } from "src/entities/participant.entity";
import { DataSource, Repository } from "typeorm";


@Injectable()
export class ParticipantService {
    constructor(
        @InjectRepository(Participant) private participantRepo: Repository<Participant>,
        private readonly dataSource: DataSource
    ) {}

    async findParticipants(sessionId: number){
        return this.participantRepo
                    .createQueryBuilder('participant')
                    .leftJoin('participant.user', 'user')
                    .where('participant.sessionId = :sessionId', { sessionId })
                    .select([
                        'score',
                        'joinedAt',
                        'user.firstname AS firstname',
                        'user.lastname AS lastname',
                    ])
                    .orderBy('participant.score', 'DESC')
                    .getRawMany();
    }

    async createRecord(sessionId: number, userId: number): Promise<void> {
        const recordExisted = await this.participantRepo.findOne({
            where: {
                session: { id: sessionId },
                user: { id: userId }
            }
        });

        if (!recordExisted) {
            const newParticipant = this.participantRepo.create({
                session: { id: sessionId },
                user: { id: userId },
                joinedAt: new Date()
            });
            
            await this.participantRepo.save(newParticipant);
        }
    }

    async createScore(sessionId: number, results: { userId: number, totalScore: number }[]){
        if (!results || results.length === 0) 
            return;

        await this.dataSource.transaction(async (manager) => {
            
            const scoreUpdated = results.map(player => {
                return manager.createQueryBuilder()
                            .update(Participant)
                            .set({ score: player.totalScore })
                            .where("sessionId = :sessionId", { sessionId })
                            .andWhere("userId = :userId", { userId: player.userId })
                            .execute();
            });

            await Promise.all(scoreUpdated);
        });
    }
}