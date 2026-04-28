import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { getAppEnv } from "@meeting-intelligence/config";
import * as schema from "./schema";

declare global {
  var __meetingIntelligencePool__: Pool | undefined;
  var __meetingIntelligenceDb__:
    | ReturnType<typeof drizzle<typeof schema>>
    | undefined;
}

export function getDbPool() {
  if (!globalThis.__meetingIntelligencePool__) {
    globalThis.__meetingIntelligencePool__ = new Pool({
      connectionString: getAppEnv().DATABASE_URL,
    });
  }

  return globalThis.__meetingIntelligencePool__;
}

export function getDb() {
  if (!globalThis.__meetingIntelligenceDb__) {
    globalThis.__meetingIntelligenceDb__ = drizzle(getDbPool(), { schema });
  }

  return globalThis.__meetingIntelligenceDb__;
}
