import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { SessionStatus } from "src/entities/enums/session-status.enum";
import { Participant } from "src/entities/participant.entity";
import { Presentation } from "src/entities/presentation.entity";
import { Session } from "src/entities/session.entity";
import { Repository } from "typeorm";


@Injectable()
export class SessionService {
    constructor(
        @InjectRepository(Session) private sessionRepo: Repository<Session>,
        @InjectRepository(Presentation) private presentationRepo: Repository<Presentation>,
        @InjectRepository(Participant) private participantRepo: Repository<Participant>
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

    async findSessions(presentationId: number){
        const sessions = await this.sessionRepo.find({
            where: {
                status: SessionStatus.ENDED,
                presentation: {
                    id: presentationId
                }
            }
        });

        return sessions;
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
    
    async end(code: string, ownerId: number) {
        const session = await this.sessionRepo
                    .createQueryBuilder('session')
                    .innerJoin('session.presentation', 'presentation')
                    .where('session.code = :code', { code })
                    .andWhere('presentation.ownerId = :ownerId', { ownerId }) 
                    .getOne();

        if (!session) {
            throw new ForbiddenException('Bạn không có quyền chỉnh sửa phiên này hoặc phiên không tồn tại');
        }

        session.status = SessionStatus.ENDED;
        return await this.sessionRepo.save(session);
    }
}