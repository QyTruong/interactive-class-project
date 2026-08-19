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
import { ParticipantService } from "../participant/participant.service";
import { ChoiceService } from "../choice/choice.service";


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
        private readonly quizService: QuizService,
        private readonly participantService: ParticipantService,
        private readonly choiceService: ChoiceService
    ) {}

    @WebSocketServer()
    server: Server;

    handleConnection(client: Socket) {
        console.log(`Client connected: ${client.id}`);
    }
    
    async handleDisconnect(client: Socket) {
        try {
            // 1. Lấy thông tin từ Redis
            const socketInfoRaw = await this.redisService.get<any>(`socket:${client.id}`);
            if (!socketInfoRaw) {
                console.log(`[Disconnect] Không tìm thấy socketInfo cho ${client.id}`);
                return;
            }
    
            // Đảm bảo parse JSON nếu nó đang là string (do lúc set bạn dùng JSON.stringify)
            const socketInfo = JSON.parse(socketInfoRaw)
            const { userId, code } = socketInfo; 
    
            // 2. Xóa khỏi map socket
            await this.redisService.del(`socket:${client.id}`);
    
            // 3. Lấy thông tin participant từ phòng
            const currentParticipantRaw = await this.redisService.hget<any>(`session:${code}:participants`, userId);
            
            if (currentParticipantRaw) {
                // Đảm bảo parse JSON cho currentParticipant
                const currentParticipant = JSON.parse(currentParticipantRaw)
                
                // Nếu đúng cái tab đang mở bị tắt
                if (currentParticipant.socketId === client.id) {
                    // Xóa user khỏi danh sách phòng
                    await this.redisService.hdel(`session:${code}:participants`, userId);
                    
                    const room = this.getRoomName(code);
                    const totalOnline = await this.redisService.hlen(`session:${code}:participants`);
                    
                    console.log(`[Disconnect] Báo cho phòng ${room} - Số người còn lại: ${totalOnline}`);
                    
                    // Báo cho những người còn lại trong phòng
                    this.server.to(room).emit('participant-left', {
                        userId: userId,
                        totalParticipants: totalOnline
                    });
                } else {
                     console.log(`[Disconnect] Socket ID không khớp. Client tắt: ${client.id}, Redis lưu: ${currentParticipant.socketId}`);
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
                username: user.username,
            });

            await this.redisService.hset(`session:${session.code}:participants`, user.id, participant);
            await this.redisService.set(`socket:${client.id}`, JSON.stringify({ userId: user.id, code: session.code }), 86400);
            
            const totalOnline = await this.redisService.hlen(`session:${session.code}:participants`);
            
            const rawParticipants = await this.redisService.hgetall(`session:${session.code}:participants`);
            const participants = Object.values(rawParticipants || {}).map(data => {
                const { socketId, ...participant } = JSON.parse(data as string);
                return participant;
            });

            client.emit('joined-session', {
                sessionId: session.id,
                code: session.code,
                indexh: session.indexh,
                indexv: session.indexv,
                status: session.status,
                username: user.username,
                totalParticipants: totalOnline,
                participants: participants,
            });

            const redisKey = this.getQuizStateRedisKey(session.code);
            const currentQuizState = await this.redisService.get<QuizState>(redisKey);

            if (currentQuizState && currentQuizState.isStarted){
                client.emit('quiz-restore-state', currentQuizState);
            }

            client.to(room).emit('participant-joined', {
                totalParticipants: totalOnline
            });
            
            this.participantService.createRecord(session.id, user.id);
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
    async handleSyncQuizStage(@MessageBody() body: { sessionCode: string, nextIndex: number, stage: string, questionId?: number }) {
        const room = this.getRoomName(body.sessionCode);
        const redisKey = this.getQuizStateRedisKey(body.sessionCode);
        console.log("QuestionId: " + body.questionId)

        const newState: QuizState = {
            isStarted: true, 
            questionIndex: body.nextIndex,
            stage: body.stage 
        };

        await this.redisService.set(redisKey, newState, 60 * 60 * 24);

        if (body.questionId && body.stage === 'playing'){
            const correctChoice = await this.choiceService.getCorrectChoice(body.questionId);

            console.log(correctChoice?.id);
            
            if (correctChoice) {
                const correctAnswerRedisKey = `session:${body.sessionCode}:correct_answer`;
                await this.redisService.set(correctAnswerRedisKey, correctChoice.id, 600);
            }
        }

        this.server.to(room).emit('quiz-sync-stage', {
            nextIndex: body.nextIndex,
            stage: body.stage
        });
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('participant-submit-answer')
    async handleParticipantSubmitAnswer(@ConnectedSocket() client: Socket, @MessageBody() body: { sessionCode: string, choiceId: number }) {
        const room = this.getRoomName(body.sessionCode);
        const participantId = client.data.user.id;

        const result = await this.quizService.processAnswer(body.sessionCode, participantId, body.choiceId);

        this.server.to(room).emit('quiz-stats-updated', {
            optionId: body.choiceId
        });

        if (result) {
            console.log(result);

            client.emit('quiz-answer-result', {
                choiceId: body.choiceId,
                isCorrect: result.isCorrect,
                score: result.score
            });
        }
    }

}