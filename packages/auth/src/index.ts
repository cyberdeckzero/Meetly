import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getAppEnv } from "@meeting-intelligence/config";
import { authSchema, getDb } from "@meeting-intelligence/db";

function getAuthSecret() {
  const env = getAppEnv();

  if (env.BETTER_AUTH_SECRET) {
    return env.BETTER_AUTH_SECRET;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("BETTER_AUTH_SECRET is required in production.");
  }

  return "development-only-better-auth-secret-change-before-deploy";
}

function getTrustedOrigins() {
  const env = getAppEnv();
  const configuredOrigins =
    env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean) ?? [];

  return Array.from(new Set([env.BETTER_AUTH_URL, ...configuredOrigins]));
}

export const auth = betterAuth({
  appName: "Meeting Intelligence Platform",
  baseURL: getAppEnv().BETTER_AUTH_URL,
  secret: getAuthSecret(),
  trustedOrigins: getTrustedOrigins(),
  database: drizzleAdapter(getDb(), {
    provider: "pg",
    schema: authSchema,
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
});

export type AuthSession = typeof auth.$Infer.Session;

function getSafeSessionErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);

  return message.replace(/(params?:\s*)[^\n]+/gi, "$1[REDACTED]");
}

export async function getSessionFromHeaders(headers: Headers) {
  try {
    return await auth.api.getSession({ headers });
  } catch (error) {
    console.error("Unable to load auth session.", getSafeSessionErrorMessage(error));
    return null;
  }
}
