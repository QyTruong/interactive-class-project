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
        const stringValue = JSON.stringify(data);
        let result: string;

        if (expiry) {
            result = await this.redis.set(key, stringValue, 'EX', expiry);
        } else {
            result = await this.redis.set(key, stringValue);
        }
         
        return result === 'OK';
    }

    async sadd(key: string, member: number): Promise<number>{
        return await this.redis.sadd(key, String(member));
    }

    async smembers(key: string): Promise<string[]> {
        return await this.redis.smembers(key);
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

    async zincrby(key: string, increment: number, member: string): Promise<string> {
        return this.redis.zincrby(key, increment, member);
    }
    
    async zrevrange(key: string, start: number, stop: number, withScores: 'WITHSCORES'): Promise<string[]> {
        return this.redis.zrevrange(key, start, stop, withScores);
    }

    async hincrby(key: string, field: string | number, increment: number): Promise<number> {
        return await this.redis.hincrby(key, String(field), increment);
    }
    
    onModuleDestroy() {
        this.redis.quit();
        this.sub.quit();
    }
    
}