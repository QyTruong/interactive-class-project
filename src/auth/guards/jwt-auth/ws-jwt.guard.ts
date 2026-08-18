import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { AuthJwtPayload } from 'src/auth/types/auth-jwtPayload';

@Injectable()
export class WsJwtGuard implements CanActivate {
    constructor(private jwtService: JwtService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        try {
            const client: Socket = context.switchToWs().getClient();
            
            let token = client.handshake.auth?.token || client.handshake.headers?.authorization;

            if (token && token.startsWith('Bearer ')) {
                token = token.split(' ')[1];
            }

            if (!token) {
                throw new WsException('Missing token');
            }

            const payload = await this.jwtService.verifyAsync<AuthJwtPayload>(token);

            client.data.user = {
                id: payload.subject,
                username: payload.username
            };

            return true;
        } catch (error) {
            console.error('WsJwtGuard Error:', error.message);
            throw new WsException('Unauthorized: Invalid token');
        }
    }
}