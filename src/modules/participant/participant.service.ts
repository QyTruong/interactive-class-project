import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Participant } from "src/entities/participant.entity";
import { Repository } from "typeorm";


@Injectable()
export class ParticipantService {
    constructor(@InjectRepository(Participant) private participantRepo: Repository<Participant>) {}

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
}