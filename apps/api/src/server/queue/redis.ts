import IORedis from "ioredis";
import { getAppEnv } from "@meeting-intelligence/config";

export function createRedisConnection() {
  return new IORedis(getAppEnv().REDIS_URL, {
    maxRetriesPerRequest: null,
  });
}
