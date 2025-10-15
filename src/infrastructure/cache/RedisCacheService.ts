import { ICacheService } from './types/ICacheService';
import { redisClient } from './redisClient';

export class RedisCacheService implements ICacheService {
  async get<T>(key: string): Promise<T | null> {
    const data = await redisClient.get(key);
    if (!data) return null;
    return JSON.parse(data) as T;
  }

  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    await redisClient.set(key, JSON.stringify(value), { EX: ttlSeconds });
  }
}

export const cacheService = new RedisCacheService();
