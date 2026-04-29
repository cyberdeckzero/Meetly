import type { Config } from "drizzle-kit";
import { loadAppEnvFiles } from "@meeting-intelligence/config";

loadAppEnvFiles("../..");

export default {
  out: "./migrations",
  schema: "./src/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
} satisfies Config;
