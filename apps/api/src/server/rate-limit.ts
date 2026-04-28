import { PublicApiError } from "../security/errors";
import { createRedisConnection } from "./queue/redis";

type RateLimitRecord = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, RateLimitRecord>();
let redisConnection: ReturnType<typeof createRedisConnection> | null = null;

type AssertRateLimitInput = {
  key: string;
  limit: number;
  windowMs: number;
};

function getRedisConnection() {
  redisConnection ??= createRedisConnection();
  return redisConnection;
}

function assertMemoryRateLimit(input: AssertRateLimitInput) {
  const now = Date.now();
  const existing = buckets.get(input.key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(input.key, {
      count: 1,
      resetAt: now + input.windowMs,
    });
    return;
  }

  if (existing.count >= input.limit) {
    throw new PublicApiError("Rate limit exceeded. Try again shortly.", 429);
  }

  existing.count += 1;
  buckets.set(input.key, existing);
}

async function assertRedisRateLimit(input: AssertRateLimitInput) {
  const redis = getRedisConnection();
  const count = await redis.incr(input.key);

  if (count === 1) {
    await redis.pexpire(input.key, input.windowMs);
  }

  if (count > input.limit) {
    throw new PublicApiError("Rate limit exceeded. Try again shortly.", 429);
  }
}

export async function assertRateLimit(input: AssertRateLimitInput) {
  if (process.env.NODE_ENV === "test") {
    assertMemoryRateLimit(input);
    return;
  }

  try {
    await assertRedisRateLimit(input);
  } catch (error) {
    if (error instanceof PublicApiError) {
      throw error;
    }

    assertMemoryRateLimit(input);
  }
}

export function getRateLimitKey(request: Request, scope: string) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip");
  const client = forwardedFor || realIp || "local";

  return `${scope}:${client.replace(/[^a-zA-Z0-9:._-]/g, "_")}`;
}
