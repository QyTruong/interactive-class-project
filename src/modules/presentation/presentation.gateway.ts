import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Server, Socket } from 'socket.io';


@WebSocketGateway({
    namespace: '/presentation',
    cors: {
        origin: 'http://localhost:5173'
    }
})

export class PresentationGateway implements OnGatewayConnection, OnGatewayDisconnect {
    
    @WebSocketServer()
    server: Server;

    handleConnection(client: Socket) {
        console.log(`Client connected: ${client.id}`);
    }
    
    handleDisconnect(client: Socket) {
        console.log(`Client disconnected: ${client.id}`);
    }
    

    private getRoomName(presentationId: number) {
        return `presentation:${presentationId}`;
    }

    @SubscribeMessage('join-presentation')
    async handleJoinPresentation(@ConnectedSocket() client: Socket, @MessageBody() body: { presentationId: number }) {
        const room = this.getRoomName(body.presentationId);

        await client.join(room);

        client.emit('joined-presentation', {
            presentationId: body.presentationId,
        });
    }

    @SubscribeMessage('leave-presentation')
    async handleLeavePresentation(@ConnectedSocket() client: Socket, @MessageBody() body: { presentationId: number }) {
        const room = this.getRoomName(body.presentationId);

        await client.leave(room);

        client.emit('left-presentation', {
            presentationId: body.presentationId,
        });
    }

}