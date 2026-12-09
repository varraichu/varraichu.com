/**
 * Shared tear-off state for every visitor.
 *
 * `gen` is the batch number: it goes up each time the last strip is torn and
 * the flyer is restocked. `torn` lists the strip indexes torn in this batch.
 *
 * Uses Upstash Redis when its env vars are set (UPSTASH_REDIS_REST_URL/TOKEN or
 * Vercel's KV_REST_API_URL/TOKEN). Without them it falls back to memory, which
 * is fine locally but is NOT shared between serverless instances in production.
 */
import { Redis } from '@upstash/redis';

export const STRIP_COUNT = 8;

export interface FlyerState {
  gen: number;
  torn: number[];
}

const GEN_KEY = 'flyer:gen';
const TORN_KEY = 'flyer:torn';

const env = (name: string): string | undefined =>
  process.env[name] ?? (import.meta.env as Record<string, string | undefined>)[name];

const url = env('UPSTASH_REDIS_REST_URL') ?? env('KV_REST_API_URL');
const token = env('UPSTASH_REDIS_REST_TOKEN') ?? env('KV_REST_API_TOKEN');
const redis = url && token ? new Redis({ url, token }) : null;

// Atomic: ignore tears from a stale batch, add the strip, restock when full.
const TEAR_SCRIPT = `
local gen = tonumber(redis.call('GET', KEYS[1]) or '0')
if tonumber(ARGV[2]) == gen then
  redis.call('SADD', KEYS[2], ARGV[1])
  if redis.call('SCARD', KEYS[2]) >= tonumber(ARGV[3]) then
    redis.call('DEL', KEYS[2])
    gen = redis.call('INCR', KEYS[1])
  end
end
return {gen, redis.call('SMEMBERS', KEYS[2])}
`;

const normalize = (gen: unknown, torn: unknown): FlyerState => ({
  gen: Number(gen ?? 0),
  torn: (Array.isArray(torn) ? torn : []).map(Number).sort((a, b) => a - b),
});

const memory = { gen: 0, torn: new Set<number>() };

export async function getState(): Promise<FlyerState> {
  if (!redis) return normalize(memory.gen, [...memory.torn]);
  const [gen, torn] = await Promise.all([redis.get<number>(GEN_KEY), redis.smembers(TORN_KEY)]);
  return normalize(gen, torn);
}

export async function tearStrip(index: number, gen: number): Promise<FlyerState> {
  if (!redis) {
    if (gen === memory.gen) {
      memory.torn.add(index);
      if (memory.torn.size >= STRIP_COUNT) {
        memory.torn.clear();
        memory.gen += 1;
      }
    }
    return getState();
  }
  const [newGen, torn] = await redis.eval<string[], [number, string[]]>(
    TEAR_SCRIPT,
    [GEN_KEY, TORN_KEY],
    [String(index), String(gen), String(STRIP_COUNT)],
  );
  return normalize(newGen, torn);
}
