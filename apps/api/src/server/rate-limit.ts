type RateLimitRecord = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, RateLimitRecord>();

type AssertRateLimitInput = {
  key: string;
  limit: number;
  windowMs: number;
};

export function assertRateLimit(input: AssertRateLimitInput) {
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
    throw new Error("Rate limit exceeded. Try again shortly.");
  }

  existing.count += 1;
  buckets.set(input.key, existing);
}

export function getRateLimitKey(request: Request, scope: string) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip");
  const client = forwardedFor || realIp || "local";

  return `${scope}:${client}`;
}
