import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Redis from "ioredis";

@Injectable()
export class RedisService implements OnModuleDestroy {
    private readonly redis: Redis;
    private readonly sub: Redis;
    
    private readonly channelHandlers = new Map<string, Array<(message: any) => void>>();

    constructor(private readonly configService: ConfigService){
        this.redis = new Redis({
            host: this.configService.get<string>('redis.host'),
            port: this.configService.get<number>('redis.port')
        })

        this.sub = new Redis({
            host: this.configService.get<string>('redis.host'),
            port: this.configService.get<number>('redis.port')
        })

        this.sub.on('message', (channel, message) => {
            const handlers = this.channelHandlers.get(channel);
            if (handlers) {
                try {
                    const parsedMessage = JSON.parse(message);
                    handlers.forEach(handler => handler(parsedMessage));
                } catch (error) {
                    console.error(`Error parsing message from channel ${channel}`, error);
                }
            }
        });
    }

    async getCache<T>(key: string): Promise<T | undefined> {
        const data = await this.redis.get(key);
        if (data) {
            return JSON.parse(data) as T;
        } 
            
    }

    async setCache(key: string, data: any, expiry?: number): Promise<boolean> {
        const result = await this.redis.set(key, JSON.stringify(data));
        if (expiry) 
            await this.redis.expire(key, expiry);
        
        return result === 'OK';
    }

    async publish(channel: string, message: Record<string, any>) {
        await this.redis.publish(channel, JSON.stringify(message));
    }

    async subscribe(channel: string, handler: (message: any) => void) {
        if (!this.channelHandlers.has(channel)) {
            this.channelHandlers.set(channel, []);
            await this.sub.subscribe(channel);
        }

        let handlers = this.channelHandlers.get(channel);

        if (!handlers){
            handlers = [];
            this.channelHandlers.set(channel, handlers);
            await this.sub.subscribe(channel);
        }

        handlers.push(handler);
    }

    
    onModuleDestroy() {
        this.redis.quit();
        this.sub.quit();
    }
    
}