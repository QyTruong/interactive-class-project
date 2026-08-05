import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { SessionStatus } from "src/entities/enums/session-status.enum";
import { Presentation } from "src/entities/presentation.entity";
import { Session } from "src/entities/session.entity";
import { Repository } from "typeorm";


@Injectable()
export class SessionService {
    constructor(
        @InjectRepository(Session) private sessionRepo: Repository<Session>,
        @InjectRepository(Presentation) private presentationRepo: Repository<Presentation>,
    ) {}

    private generateCode(): string {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    async createOrResume(presentationId: number, ownerId: number){
        const presentation = await this.presentationRepo.findOne({
            where: { 
                id: presentationId, 
                owner: { id: ownerId }
            }
        });

        if (!presentation) {
            throw new NotFoundException('Presentation not found');
        }

        const curSession = await this.sessionRepo.findOne({
            where: {
                presentation: { id: presentationId },
                status: SessionStatus.LIVE
            },
        });

        if (curSession){
            return curSession;
        }

        const code = this.generateCode();
        const newSession = this.sessionRepo.create({
            presentation, code
        });

        return this.sessionRepo.save(newSession);
    }

    async findByCode(code: string){
        const session = await this.sessionRepo.findOne({
            where: { 
                code,
                status: SessionStatus.LIVE
            },
            relations: {
                presentation: true
            }
        });
    
        if (!session) {
            throw new NotFoundException("Session not found");
        }
    
        return session;
    }

    async updateCurrentPosition(sessionId: number, indexh: number, indexv: number) {
        const session = await this.sessionRepo.findOne({ 
            where: { id: sessionId } 
        });
        
        if (!session) {
            throw new NotFoundException('Session not found');
        }
    
        session.indexh = indexh;
        session.indexv = indexv;

        return this.sessionRepo.save(session);
    }
    
    async end(sessionId: number) {
        const session = await this.sessionRepo.findOne({ 
            where: { id: sessionId } 
        });

        if (!session) {
          throw new NotFoundException('Session not found');
        }
    
        session.status = SessionStatus.ENDED;
        
        return this.sessionRepo.save(session);
    }

    async reset(presentationId: number) {
        const session = await this.sessionRepo.findOne({
          where: { presentation: { id: presentationId } },
        });
    
        if (!session) 
            return { message: 'No session to reset' };
    
        // Sau này: DELETE Participant, DELETE Answer nằm ở đây
        // ... logic xóa dữ liệu liên quan
    
        // DELETE Session
        await this.sessionRepo.delete(session.id);
      }
}