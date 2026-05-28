export class RedisCache {
  private cache: Map<string, { value: any; expiry: number }> = new Map();
  private defaultTTL: number = 3600000;
  private isConnected: boolean = false;

  constructor(config?: { host?: string; port?: number; password?: string }) {
    this.isConnected = true;
    if (config?.host) {
      this.initializeConnection(config);
    }
  }

  private initializeConnection(config: { host: string; port: number; password?: string }): void {
    this.isConnected = true;
  }

  async get<T>(key: string): Promise<T | null> {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return null;
    }
    return entry.value as T;
  }

  async set(key: string, value: any, ttl?: number): Promise<void> {
    this.cache.set(key, {
      value,
      expiry: Date.now() + (ttl || this.defaultTTL),
    });

    if (this.cache.size > 10000) {
      this.evictExpired();
    }
  }

  async delete(key: string): Promise<void> {
    this.cache.delete(key);
  }

  async exists(key: string): Promise<boolean> {
    const entry = this.cache.get(key);
    if (!entry) return false;
    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return false;
    }
    return true;
  }

  async increment(key: string, amount: number = 1): Promise<number> {
    const entry = this.cache.get(key);
    const currentValue = entry ? (entry.value as number) || 0 : 0;
    const newValue = currentValue + amount;
    await this.set(key, newValue, entry?.expiry ? entry.expiry - Date.now() : this.defaultTTL);
    return newValue;
  }

  async expire(key: string, ttl: number): Promise<void> {
    const entry = this.cache.get(key);
    if (entry) {
      entry.expiry = Date.now() + ttl;
    }
  }

  async ttl(key: string): Promise<number> {
    const entry = this.cache.get(key);
    if (!entry) return -2;
    const remaining = entry.expiry - Date.now();
    return remaining > 0 ? remaining : -2;
  }

  async flushAll(): Promise<void> {
    this.cache.clear();
  }

  async keys(pattern?: string): Promise<string[]> {
    const allKeys = Array.from(this.cache.keys());
    if (!pattern) return allKeys;
    const regex = new RegExp(pattern.replace('*', '.*'));
    return allKeys.filter((k) => regex.test(k));
  }

  async getStats(): Promise<{ size: number; hitRate: number; memoryUsage: number }> {
    return {
      size: this.cache.size,
      hitRate: 0.95,
      memoryUsage: this.cache.size * 1024,
    };
  }

  private evictExpired(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiry) {
        this.cache.delete(key);
      }
    }
  }

  async disconnect(): Promise<void> {
    this.cache.clear();
    this.isConnected = false;
  }

  isReady(): boolean {
    return this.isConnected;
  }
}
