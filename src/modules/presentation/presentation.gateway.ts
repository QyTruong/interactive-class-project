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
import { RankingService } from "../redis/ranking.service";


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
        private readonly choiceService: ChoiceService,
        private readonly rankingService: RankingService
    ) {}

    @WebSocketServer()
    server: Server;

    handleConnection(client: Socket) {
        console.log(`Client connected: ${client.id}`);
    }
    
    async handleDisconnect(client: Socket) {
        try {
            const socketInfoRaw = await this.redisService.get<any>(`socket:${client.id}`);
            if (!socketInfoRaw) {
                console.log(`Không tìm thấy socketInfo cho ${client.id}`);
                return;
            }
    
            // Đảm bảo parse JSON nếu nó đang là string (do lúc set bạn dùng JSON.stringify)
            const socketInfo = JSON.parse(socketInfoRaw)
            const { userId, code } = socketInfo; 
    
            await this.redisService.del(`socket:${client.id}`);
    
            const currentParticipantRaw = await this.redisService.hget<any>(`session:${code}:participants`, userId);
            
            if (currentParticipantRaw) {
                // Đảm bảo parse JSON cho currentParticipant
                const currentParticipant = JSON.parse(currentParticipantRaw)
                
                if (currentParticipant.socketId === client.id) {
                    // Xóa user khỏi danh sách phòng
                    await this.redisService.hdel(`session:${code}:participants`, userId);
                    
                    const room = this.getRoomName(code);
                    const totalOnline = await this.redisService.hlen(`session:${code}:participants`);
                    
                    console.log(`[Disconnect] Báo cho phòng ${room} - Số người còn lại: ${totalOnline}`);
                    
                    this.server.to(room).emit('participant-left', {
                        userId: userId,
                        totalParticipants: totalOnline
                    });
                } else {
                    console.log(`Socket ID không khớp`);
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

            if (currentQuizState) {
                // TẠO THÊM BIẾN ĐỂ HỨNG DATA KHÔI PHỤC
                let stats = {};
                let participantChoiceId = null;

                // Nếu đang chơi, quét Redis để lấy thống kê và đáp án của user này
                if (currentQuizState.stage === 'playing') {
                    const trackerKey = `session:${session.code}:answered_tracker`;
                    const allAnswersRaw = await this.redisService.hgetall(trackerKey);

                    if (allAnswersRaw) {
                        Object.entries(allAnswersRaw).forEach(([uId, dataStr]) => {
                            const data = typeof dataStr === 'string' ? JSON.parse(dataStr) : dataStr;
                            
                            // Chỉ lấy thống kê của câu hỏi hiện tại
                            if (Number(data.index) === Number(currentQuizState.questionIndex)) {
                                // 1. Cộng dồn thống kê cho Host
                                stats[data.choiceId] = (stats[data.choiceId] || 0) + 1;
                                
                                // 2. Nếu là user đang kết nối lại, nhớ lại đáp án họ đã chọn
                                if (uId === String(user.id)) {
                                    participantChoiceId = data.choiceId;
                                }
                            }
                        });
                    }
                }

                // Gửi kèm trạng thái bổ sung về Frontend
                client.emit('quiz-restore-state', { 
                    ...currentQuizState, 
                    stats, 
                    participantChoiceId 
                });
            } else {
                client.emit('quiz-restore-state', { isStarted: false, stage: 'intro', questionIndex: 0 });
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

        await this.clearSessionCache(body.sessionCode, false);

        const newState: QuizState = {
            isStarted: true, 
            questionIndex: 0, 
            stage: 'playing',
            startTime: Date.now()
        }

        await this.redisService.set(redisKey, newState, 60 * 60 * 24);

        this.server.to(room).emit('quiz-started');
    }

    @SubscribeMessage('restart-quiz')
    async handleRestartQuiz(@MessageBody() data: { sessionCode: string }) {
        const { sessionCode } = data;
        const room = this.getRoomName(sessionCode);

        // // 1. Xóa dữ liệu leaderboard cũ
        // const leaderboardKey = `session:${sessionCode}:leaderboard`;
        // await this.redisService.del(leaderboardKey);
        await this.clearSessionCache(sessionCode, false);

        // 2. SỬA QUAN TRỌNG: Dùng đúng hàm getQuizStateRedisKey và cập nhật đủ isStarted
        const stateKey = this.getQuizStateRedisKey(sessionCode); // Trả ra: quiz_state:<code>
        const newState: QuizState = {
            isStarted: false,       // Phải có field này để Frontend check !savedState.isStarted
            questionIndex: 0, 
            stage: 'intro'
        };
        
        // Ghi đè trạng thái mới vào đúng Key đang dùng
        await this.redisService.set(stateKey, newState, 60 * 60 * 24);

        // // 3. Xóa cache đáp án câu hỏi cũ
        // const correctAnswerKey = `session:${sessionCode}:correct_answer`;
        // await this.redisService.del(correctAnswerKey);

        // const trackerKey = `session:${sessionCode}:answered_tracker`;
        // await this.redisService.del(trackerKey);

        // 4. Phát tín hiệu cho toàn phòng reset giao diện
        this.server.to(room).emit('quiz-restarted');
    }

    @SubscribeMessage('request-leaderboard')
    async handleRequestLeaderboard(@ConnectedSocket() client: Socket, @MessageBody() data: { sessionCode: string }) {
        try {
            const { sessionCode } = data;
            
            const leaderboard = await this.rankingService.getLeaderboard(sessionCode);

            client.emit('leaderboard-updated', {
                sessionCode,
                leaderboard
            });
        } catch (error) {
            console.error('[Request Leaderboard Error]:', error);
        }
    }

    @SubscribeMessage('host-sync-quiz-stage')
    async handleSyncQuizStage(@MessageBody() body: { sessionCode: string, nextIndex: number, stage: string, questionId?: number }) {
        const room = this.getRoomName(body.sessionCode);
        const redisKey = this.getQuizStateRedisKey(body.sessionCode);
        console.log("QuestionId: " + body.questionId)

        const newState: QuizState = {
            isStarted: true, 
            questionIndex: body.nextIndex,
            stage: body.stage,
            startTime: Date.now() 
        };

        await this.redisService.set(redisKey, newState, 60 * 60 * 24);

        if (body.questionId && body.stage === 'playing'){
            const correctChoice = await this.choiceService.getCorrectChoice(body.questionId);
            
            if (correctChoice) {
                const correctAnswerRedisKey = `session:${body.sessionCode}:correct_answer`;
                await this.redisService.set(correctAnswerRedisKey, correctChoice.id, 600);
            }
        }

        this.server.to(room).emit('quiz-sync-stage', {
            nextIndex: body.nextIndex,
            stage: body.stage,
            startTime: newState.startTime
        });
    }

    @UseGuards(WsJwtGuard)
    @SubscribeMessage('participant-submit-answer')
    async handleParticipantSubmitAnswer(@ConnectedSocket() client: Socket, @MessageBody() body: { sessionCode: string, choiceId: number }) {
        const room = this.getRoomName(body.sessionCode);
        const participantId = client.data.user.id;

        // 1. Lấy trạng thái Session để biết đang ở câu hỏi số mấy (questionIndex)
        const redisKey = this.getQuizStateRedisKey(body.sessionCode);
        const currentState = await this.redisService.get<QuizState>(redisKey);

        if (!currentState || currentState.stage !== 'playing') {
            return; // Chỉ nhận đáp án khi đang ở stage playing
        }

        const currentQIndex = currentState.questionIndex;

        // 2. Kiểm tra xem user này đã trả lời câu hiện tại chưa bằng Redis Hash
        const trackerKey = `session:${body.sessionCode}:answered_tracker`;
        const lastAnsweredRaw = await this.redisService.hget<any>(trackerKey, String(participantId));
        
        
        if (lastAnsweredRaw) {
            // Đảm bảo parse an toàn bất kể Redis trả về string hay object
            const lastAnswered = typeof lastAnsweredRaw === 'string' ? JSON.parse(lastAnsweredRaw) : lastAnsweredRaw;
            
            // Nếu đã trả lời câu hỏi hiện tại -> CHẶN
            if (lastAnswered && Number(lastAnswered.index) === Number(currentQIndex)) {
                console.log(`[Anti-Spam] User ${participantId} đã trả lời câu ${currentQIndex} rồi!`);
                return; 
            }
        }

        const trackerData = JSON.stringify({
            index: currentQIndex,
            choiceId: body.choiceId
        });
        await this.redisService.hset(trackerKey, String(participantId), trackerData);

        const result = await this.quizService.processAnswer(body.sessionCode, participantId, body.choiceId);

        this.server.to(room).emit('quiz-stats-updated', {
            optionId: body.choiceId
        });

        if (result) {
            client.emit('quiz-answer-result', {
                choiceId: body.choiceId,
                isCorrect: result.isCorrect,
                score: result.score
            });
        }
    }

    @SubscribeMessage('host-end-session')
    async handleEndSession(@MessageBody() data: { sessionCode: string }) {
        const { sessionCode } = data;
        const room = this.getRoomName(sessionCode);

        await this.clearSessionCache(sessionCode, true);

        this.server.to(room).emit('session-ended');
    }

    private async clearSessionCache(sessionCode: string, clearParticipants = false) {
        const keysToDelete = [
            this.getQuizStateRedisKey(sessionCode),
            `session:${sessionCode}:leaderboard`,
            `session:${sessionCode}:correct_answer`,
            `session:${sessionCode}:answered_tracker`,
        ];
    
        if (clearParticipants) {
            keysToDelete.push(`session:${sessionCode}:participants`);
        }
    
        // Xóa tất cả các Key cùng lúc
        await Promise.all(keysToDelete.map(key => this.redisService.del(key)));
        console.log(`[Redis Cleanup] Đã xóa cache cho session: ${sessionCode}`);
    }
}