import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer, WsException } from "@nestjs/websockets";
import { Server, Socket } from 'socket.io';
import { JoinSessionDto } from "./dto/join-session.dto";
import { ChangeSlideDto } from "./dto/change-slide.dto";
import { SessionService } from "../session/session.service";
import { QuizState } from "./dto/quiz-state.dto";
import { OnModuleInit, UseGuards } from "@nestjs/common";
import { RedisService } from "../redis/redis.service";
import { EVENTS } from "../redis/events.constant";
import { QuizService } from "../redis/quiz.service";
import { WsJwtGuard } from "src/auth/guards/jwt-auth/ws-jwt.guard";


@WebSocketGateway({
    namespace: '/presentation',
    cors: {
        origin: 'http://localhost:5173'
    }
})

export class PresentationGateway implements OnGatewayConnection, OnGatewayDisconnect, OnModuleInit {
    
    constructor(
        private readonly sessionService: SessionService,
        private readonly redisService: RedisService,
        private readonly quizService: QuizService
    ) {}

    @WebSocketServer()
    server: Server;

    handleConnection(client: Socket) {
        console.log(`Client connected: ${client.id}`);
    }
    
    async handleDisconnect(client: Socket) {
        try {
            // 1. Lấy thông tin từ Redis
            const socketInfo = await this.redisService.get<{userId: string, code: string}>(`socket:${client.id}`);
            if (!socketInfo) 
                return;

            const { userId, code } = socketInfo; // Lấy luôn, không cần JSON.parse

            // 2. Xóa khỏi map socket
            await this.redisService.del(`socket:${client.id}`);

            // 3. Lấy thông tin participant từ phòng
            const currentParticipant = await this.redisService.hget<any>(`session:${code}:participants`, userId);
            
            if (currentParticipant) {
                // Nếu đúng cái tab đang mở bị tắt, chứ không phải do load lại trang
                if (currentParticipant.socketId === client.id) {
                    await this.redisService.hdel(`session:${code}:participants`, userId);
                    
                    const room = this.getRoomName(code) // Hàm getRoomName của bạn
                    const totalOnline = await this.redisService.hlen(`session:${code}:participants`);
                    
                    // Báo cho host biết
                    this.server.to(room).emit('participant-left', {
                        userId: userId,
                        totalParticipants: totalOnline
                    });
                }
            }
        } catch (error) {
            console.error('Disconnect error:', error);
        }
    }
    
    private getRoomName(code: string) {
        return `session:${code}`;
    }

    private getQuizStateRedisKey(code: string) {
        return `quiz_state:${code}`;
    }

    onModuleInit() {
        this.redisService.subscribe(EVENTS.LEADERBOARD_UPDATED, (payload) => {
            const room = this.getRoomName(payload.sessionCode);
            this.server.to(room).emit('leaderboard-updated', payload);
        });
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('join-session')
    async handleJoinPresentation(@ConnectedSocket() client: Socket, @MessageBody() body: JoinSessionDto) {
        try {
            const user = client.data.user;
            const session = await this.sessionService.findByCode(body.code);
            const room = this.getRoomName(session.code);
            await client.join(room);

            const participant = JSON.stringify({
                socketId: client.id, 
                name: user.username,
            });

            await this.redisService.hset(`session:${session.code}:participants`, user.id, participant);
            await this.redisService.set(`socket:${client.id}`, JSON.stringify({ userId: user.id, code: session.code }), 86400);

            client.emit('joined-session', {
                sessionId: session.id,
                code: session.code,
                indexh: session.indexh,
                indexv: session.indexv,
                status: session.status
            });

            const redisKey = this.getQuizStateRedisKey(session.code);
            const currentQuizState = await this.redisService.get<QuizState>(redisKey);

            if (currentQuizState && currentQuizState.isStarted){
                client.emit('quiz-restore-state', currentQuizState);
            }

            const totalOnline = await this.redisService.hlen(`session:${session.code}:participants`);
            client.to(room).emit('participant-joined', {
                user: user,
                totalParticipants: totalOnline
            });

        } catch(ex) {
            throw new WsException(ex.message);
        }

    }

    @SubscribeMessage('leave-session')
    async handleLeavePresentation(@ConnectedSocket() client: Socket, @MessageBody() body: JoinSessionDto) {
        const room = this.getRoomName(body.code);

        await client.leave(room);

        client.emit('left-session', {
            code: body.code
        });
    }


    @SubscribeMessage('change-slide')
    async handleChangeSlide(@MessageBody() body: ChangeSlideDto){
        try {
            const session = await this.sessionService.updateCurrentPosition(body.sessionId, body.indexh, body.indexv);
      
            const room = this.getRoomName(session.code);
      
            this.server.to(room).emit("slide-changed", {
                indexh: body.indexh,
                indexv: body.indexv
            });

          } catch (error) {
            throw new WsException(error.message);
          }
    }

    @SubscribeMessage('host-start-quiz')
    async handleStartQuiz(@MessageBody() body: { sessionCode: string }) {
        const room = this.getRoomName(body.sessionCode);
        const redisKey = this.getQuizStateRedisKey(body.sessionCode);

        const newState: QuizState = {
            isStarted: true, 
            questionIndex: 0, 
            stage: 'playing'
        }

        await this.redisService.set(redisKey, newState, 60 * 60 * 24);

        this.server.to(room).emit('quiz-started');
    }

    @SubscribeMessage('host-sync-quiz-stage')
    async handleSyncQuizStage(@MessageBody() body: { sessionCode: string, nextIndex: number, stage: string }) {
        const room = this.getRoomName(body.sessionCode);
        const redisKey = this.getQuizStateRedisKey(body.sessionCode);
        
        const newState: QuizState = {
            isStarted: true, 
            questionIndex: body.nextIndex,
            stage: body.stage 
        };

        await this.redisService.set(redisKey, newState, 60 * 60 * 24);

        this.server.to(room).emit('quiz-sync-stage', {
            nextIndex: body.nextIndex,
            stage: body.stage
        });
    }

    @SubscribeMessage('participant-submit-answer')
    async handleParticipantSubmitAnswer(@MessageBody() body: { sessionCode: string, participantId: number, choiceId: number }) {
        const room = this.getRoomName(body.sessionCode);
        
        await this.quizService.processAnswer(body.sessionCode, body.participantId, body.choiceId);

        this.server.to(room).emit('quiz-stats-updated', {
            optionId: body.choiceId
        });
    }

    
}