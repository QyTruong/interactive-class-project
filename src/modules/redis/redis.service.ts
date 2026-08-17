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


    async get<T>(key: string): Promise<T | undefined> {
        const data = await this.redis.get(key);
        if (data) {
            return JSON.parse(data) as T;
        } 
            
    }

    async set(key: string, data: any, expiry?: number): Promise<boolean> {
        const result = await this.redis.set(key, JSON.stringify(data));
        if (expiry) 
            await this.redis.expire(key, expiry);
        
        return result === 'OK';
    }

    async hset(key: string, field: string | number, value: any): Promise<number> {
        return await this.redis.hset(key, String(field), JSON.stringify(value));
    }

    async hget<T>(key: string, field: string | number): Promise<T | undefined> {
        const data = await this.redis.hget(key, String(field));
        if (data)
            return JSON.parse(data) as T;
        
        return undefined;
    }

    async hdel(key: string, field: string | number): Promise<number> {
        return await this.redis.hdel(key, String(field));
    }

    async hlen(key: string): Promise<number> {
        return await this.redis.hlen(key);
    }

    async hgetall<T>(key: string): Promise<Record<string, T>> {
        const data = await this.redis.hgetall(key);
        const result: Record<string, T> = {};
        
        for (const [fieldKey, stringValue] of Object.entries(data)) {
            result[fieldKey] = JSON.parse(stringValue) as T;
        }
        
        return result;
    }

    async del(key: string): Promise<number> {
        return await this.redis.del(key);
    }
    
    onModuleDestroy() {
        this.redis.quit();
        this.sub.quit();
    }
    
}