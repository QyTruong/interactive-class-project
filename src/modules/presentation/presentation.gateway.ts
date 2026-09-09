import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer, WsException } from "@nestjs/websockets";
import { Server, Socket } from 'socket.io';
import { ChangeSlideDto } from "./dto/change-slide.dto";
import { SessionService } from "../session/session.service";
import { QuizState } from "./dto/quiz-state.dto";
import { OnModuleInit, UseGuards } from "@nestjs/common";
import { RedisService } from "../redis/redis.service";
import { EVENTS } from "../redis/events.constant";
import { QuizService } from "../redis/quiz.service";
import { ParticipantService } from "../participant/participant.service";
import { ChoiceService } from "../choice/choice.service";
import { RankingService } from "../redis/ranking.service";
import { WsAuthGuard } from "src/auth/guards/ws-auth/ws-auth.guard";
import { JwtService } from "@nestjs/jwt";
import { AuthJwtPayload } from "src/auth/types/auth-jwtPayload";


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
        private readonly rankingService: RankingService,
        private readonly jwtService: JwtService
    ) {}

    @WebSocketServer()
    server: Server;

    async handleConnection(client: Socket) {
        try {
            let token = client.handshake.auth?.token;
            if (token && token.startsWith('Bearer ')){
                token = token.split(' ')[1];
            }

            if (!token) {
                client.disconnect();
                return;
            }

            const payload = await this.jwtService.verifyAsync<AuthJwtPayload>(token);

            client.data.user = {
                id: payload.subject,
                username: payload.username
            }
            
        } catch (error) {
            client.disconnect();
        }
    }
    
    async handleDisconnect(client: Socket) {
        try {
            const socketInfo = await this.redisService.get<any>(`socket:${client.id}`);
            if (!socketInfo) {
                console.log(`Không tìm thấy socketInfo cho ${client.id}`);
                return;
            }
    
            const { userId, username, code } = socketInfo; 
    
            await this.redisService.del(`socket:${client.id}`);
    
            const currentParticipant = await this.redisService.hget<any>(`session:${code}:participants`, userId);
            
            if (currentParticipant) {

                if (currentParticipant.socketId === client.id) {
                    await this.redisService.hdel(`session:${code}:participants`, userId);
                    
                    const room = this.getRoomName(code);
                    const totalOnline = await this.redisService.hlen(`session:${code}:participants`);
                    
                    console.log(`Disconnect - Số người còn lại: ${totalOnline}`);
                    
                    this.server.to(room).emit('participant-left', {
                        username: username,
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

    private  getQuizStateKey(code: string) {
        return `quiz_state:${code}`;
    }

    onModuleInit() {
        this.redisService.subscribe(EVENTS.LEADERBOARD_UPDATED, (payload) => {
            const room = this.getRoomName(payload.sessionCode);
            this.server.to(room).emit('leaderboard-updated', payload);
        });
    }

    @UseGuards(WsAuthGuard)
    @SubscribeMessage('join-session')
    async handleJoinPresentation(@ConnectedSocket() client: Socket, @MessageBody() body: { sessionCode: string }) {
        try {
            const { sessionCode } = body;
            const user = client.data.user;
            const session = await this.sessionService.findByCode(sessionCode);
            const room = this.getRoomName(session.code);

            console.log(sessionCode);
 
            await client.join(room);
            
            const participant = {
                socketId: client.id,
                userId: user.id,
                username: user.username,
            };

            await this.redisService.hset(`session:${session.code}:users_info`, user.id, { username: user.username });
            await this.redisService.hset(`session:${session.code}:participants`, user.id, participant);
            await this.redisService.set(`socket:${client.id}`, { userId: user.id, username: user.username, code: session.code }, 86400);


            const totalParticipants = await this.redisService.hlen(`session:${session.code}:participants`);
            
            const rawParticipants = await this.redisService.hgetall<any>(`session:${session.code}:participants`);
            const participants = Object.values(rawParticipants || {}).map((data: any) => {
                const { socketId, ...participantData } = data;
                return participantData;
            });

            client.emit('joined-session', {
                sessionId: session.id,
                code: session.code,
                indexh: session.indexh,
                indexv: session.indexv,
                status: session.status,
                username: user.username,
                totalParticipants: totalParticipants,
                participants: participants,
            });

            const quizStateKey = this.getQuizStateKey(session.code);
            const currentQuizState = await this.redisService.get<QuizState>(quizStateKey);

            if (currentQuizState) {
                let stats = {};
                let participantChoiceId = null;

                if (currentQuizState.currentStage === 'playing') {
                    const trackerKey = `session:${session.code}:answered_tracker`;
                    const allAnswers = await this.redisService.hgetall<any>(trackerKey);

                    if (allAnswers) {
                        Object.entries(allAnswers).forEach(([uId, data]) => {
                            if (Number(data.currentIndex) === Number(currentQuizState.currentIndex)) {
                                stats[data.choiceId] = (stats[data.choiceId] || 0) + 1;
                                
                                if (uId === String(user.id)) {
                                    participantChoiceId = data.choiceId;
                                }
                            }
                        });
                    }
                }

                client.emit('quiz-restore-state', { 
                    ...currentQuizState, 
                    stats, 
                    participantChoiceId 
                });


            } else {
                client.emit('quiz-restore-state', {
                    currentIndex: 0,
                    currentStage: 'intro'
                });
            }
            
            client.to(room).emit('participant-joined', {
                userId: user.id,
                username: user.username,
                totalParticipants: totalParticipants
            });

            this.participantService.createRecord(session.id, user.id);

        } catch(ex) {
            throw new WsException(ex.message);
        }

    }

    @SubscribeMessage('leave-session')
    async handleLeavePresentation(@ConnectedSocket() client: Socket, @MessageBody() body: { sessionCode: string }) {
        const { sessionCode } = body;
        
        const room = this.getRoomName(sessionCode);

        await client.leave(room);

        client.emit('left-session', {
            code: sessionCode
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
    async handleStartQuiz(@MessageBody() body: { sessionCode: string, quizId: number}) {
        const { sessionCode, quizId } = body;
        
        const room = this.getRoomName(sessionCode);
        const quizStateKey = this.getQuizStateKey(sessionCode);

        const currentState = await this.redisService.get<QuizState>(quizStateKey);

        if (currentState){
            if (currentState.currentStage === 'playing'){
                return;
            }
        }

        await this.clearSessionCache(sessionCode, false);

        const currentQuizState: QuizState = {
            isStarted: true, 
            currentIndex: 0,
            currentStage: 'playing',
            startTime: Date.now(),
            quizId: quizId
        }

        await this.redisService.set(quizStateKey, currentQuizState, 60 * 60 * 24);   

        this.server.to(room).emit('quiz-started', {
            quizId: quizId
        });
    }

    @SubscribeMessage('host-restart-quiz')
    async handleRestartQuiz(@MessageBody() body: { sessionCode: string, quizId: number }){
        const { sessionCode, quizId } = body;
        const room = this.getRoomName(sessionCode);

        const quizStateKey = this.getQuizStateKey(sessionCode);

        await this.redisService.del(quizStateKey)

        await this.redisService.publish(EVENTS.QUIZ_RESTARTED, {
            sessionCode: sessionCode,
            quizId: quizId
        });

        this.server.to(room).emit('quiz-restarted', {
            quizId: quizId
        });
    }


    @SubscribeMessage('request-leaderboard')
    async handleRequestLeaderboard(@ConnectedSocket() client: Socket, @MessageBody() body: { sessionCode: string, quizId: number }) {
        try {
            const { sessionCode, quizId } = body;
            
            const leaderboard = await this.rankingService.getLeaderboard(sessionCode, quizId);

            client.emit('leaderboard-updated', {
                sessionCode,
                leaderboard
            });
        } catch (error) {
            console.error(error);
        }
    }

    @SubscribeMessage('host-sync-quiz-stage')
    async handleSyncQuizStage(@MessageBody() body: { sessionCode: string, quizId: number, questionId: number, nextIndex: number, nextStage: string }) {
        const { sessionCode, quizId, questionId, nextIndex, nextStage } = body;
        
        const room = this.getRoomName(sessionCode);
        const quizStateKey = this.getQuizStateKey(sessionCode);

        const currentQuizState: QuizState = {
            isStarted: true,
            currentIndex: nextIndex,
            currentStage: nextStage,
            startTime: Date.now(),
            quizId: quizId
        };

        await this.redisService.set(quizStateKey, currentQuizState, 60 * 60 * 24);

        if (nextIndex && nextStage === 'playing'){
            const correctChoice = await this.choiceService.getCorrectChoice(questionId);
            
            if (correctChoice) {
                const correctAnswerRedisKey = `session:${body.sessionCode}:correct_answer`;
                await this.redisService.set(correctAnswerRedisKey, correctChoice.id, 600);
            }
        }

        this.server.to(room).emit('quiz-sync-stage', {
            nextIndex: nextIndex,
            nextStage: nextStage,
            nextStartTime: currentQuizState.startTime,
            quizId: quizId
        });
    }

    @UseGuards(WsAuthGuard)
    @SubscribeMessage('participant-submit-answer')
    async handleParticipantSubmitAnswer(@ConnectedSocket() client: Socket, @MessageBody() body: { sessionCode: string, questionId: number, choiceId: number, quizId: number }) {
        const { sessionCode, questionId, choiceId, quizId } = body;
        
        const room = this.getRoomName(sessionCode);
        const participantId = client.data.user.id;

        const quizStateKey = this.getQuizStateKey(sessionCode);
        const currentState = await this.redisService.get<QuizState>(quizStateKey);

        if (!currentState || currentState.currentStage !== 'playing') {
            return;
        }

        const currentIndex = currentState.currentIndex;

        const answeredTrackerKey = `session:${sessionCode}:answered_tracker`;
        const isAnswered = await this.redisService.hget<any>(answeredTrackerKey, String(participantId));    

        
        if (isAnswered && Number(isAnswered.index) === Number(currentIndex)){
            return;
        }
        

        const answerTracked = {
            currentIndex: currentIndex,
            choiceId: choiceId
        };

        await this.redisService.hset(answeredTrackerKey, String(participantId), answerTracked);

        // const correctChoiceId = await this.choiceService.getCorrectChoice(questionId);

        const result = await this.quizService.processAnswer(sessionCode, participantId, choiceId, questionId, quizId);

        this.server.to(room).emit('quiz-stats-updated', {
            choice: choiceId
        });


        if (result) {
            client.emit('quiz-answer-result', {
                choice: choiceId,
                correctChoice: result.correctChoice,
                isCorrect: result.isCorrect,
            });
        }
    }

    @SubscribeMessage('host-end-session')
    async handleEndSession(@MessageBody() data: { sessionCode: string }) {
        const { sessionCode } = data;
        const room = this.getRoomName(sessionCode);

        try {
            const session = await this.sessionService.findByCode(sessionCode);

            const results = await this.rankingService.calculateTotalScore(sessionCode);

            await this.participantService.createScore(session.id, results);

            await this.clearSessionCache(sessionCode, true);

            this.server.to(room).emit('session-ended');
        } catch (err) {
            console.log(err);
        }
    }

    private async clearSessionCache(sessionCode: string, clearParticipants = false) {
        const keysToDelete = [
            this.getQuizStateKey(sessionCode),
            `session:${sessionCode}:leaderboard`,
            `session:${sessionCode}:correct_answer`,
            `session:${sessionCode}:answered_tracker`,
        ];
    
        if (clearParticipants) {
            keysToDelete.push(`session:${sessionCode}:users_info`);
            keysToDelete.push(`session:${sessionCode}:quizzes`);
            keysToDelete.push(`session:${sessionCode}:participants`);
        }
    
        await Promise.all(keysToDelete.map(key => this.redisService.del(key)));
        console.log(`[Redis Cleanup] Đã xóa cache cho session: ${sessionCode}`);
    }
}