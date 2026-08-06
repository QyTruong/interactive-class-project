import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer, WsException } from "@nestjs/websockets";
import { Server, Socket } from 'socket.io';
import { JoinSessionDto } from "./dto/join-session.dto";
import { ChangeSlideDto } from "./dto/change-slide.dto";
import { SessionService } from "../session/session.service";
import { QuizState } from "./dto/quiz-state.dto";


@WebSocketGateway({
    namespace: '/presentation',
    cors: {
        origin: 'http://localhost:5173'
    }
})

export class PresentationGateway implements OnGatewayConnection, OnGatewayDisconnect {
    
    constructor(private readonly sessionService: SessionService) {}

    @WebSocketServer()
    server: Server;

    private quizStates = new Map<string, QuizState>();

    handleConnection(client: Socket) {
        console.log(`Client connected: ${client.id}`);
    }
    
    handleDisconnect(client: Socket) {
        console.log(`Client disconnected: ${client.id}`);
    }
    

    private getRoomName(code: string) {
        return `session:${code}`;
    }

    @SubscribeMessage('join-session')
    async handleJoinPresentation(@ConnectedSocket() client: Socket, @MessageBody() body: JoinSessionDto) {

        try {
            const session = await this.sessionService.findByCode(body.code);
            const room = this.getRoomName(session.code);
            await client.join(room);

            client.emit('joined-session', {
                sessionId: session.id,
                code: session.code,
                indexh: session.indexh,
                indexv: session.indexv,
                status: session.status
            });

            const currentQuizState = this.quizStates.get(session.code);
            if (currentQuizState && currentQuizState.isStarted){
                client.emit('quiz-restore-state', currentQuizState);
            }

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

    // Nhận lệnh start từ host, sau đó gửi event start đến các participants
    @SubscribeMessage('host-start-quiz')
    handleStartQuiz(@MessageBody() body: { sessionCode: string }) {
        const room = this.getRoomName(body.sessionCode);

        this.quizStates.set(body.sessionCode, { 
            isStarted: true, 
            questionIndex: 0, 
            stage: 'playing' 
        });

        this.server.to(room).emit('quiz-started');
    }

    // Nhận lệnh chuyển question từ, sau đó trả ra vị trí của hỏi và stage tiếp theo (khi hết câu hỏi)
    @SubscribeMessage('host-sync-quiz-stage')
    handleSyncQuizStage(@MessageBody() body: { sessionCode: string, nextIndex: number, stage: string }) {
        const room = this.getRoomName(body.sessionCode);
        
        this.quizStates.set(body.sessionCode, {
            isStarted: true, 
            questionIndex: body.nextIndex, 
            stage: body.stage 
        })

        this.server.to(room).emit('quiz-sync-stage', {
            nextIndex: body.nextIndex,
            stage: body.stage
        });
    }

    // Participant gửi choice, sau đó sẽ cập nhật vào thống kê và HostStatsView
    @SubscribeMessage('participant-submit-answer')
    handleParticipantSubmitAnswer(@MessageBody() body: { sessionCode: string, optionId: number }) {
        const room = this.getRoomName(body.sessionCode);
        // Ở đây có thể lưu vào DB hoặc Redis trước nếu cần tính điểm
        
        // Gửi sự kiện update stats (Host đang lắng nghe cái này)
        this.server.to(room).emit('quiz-stats-updated', {
            optionId: body.optionId
        });
    }
}