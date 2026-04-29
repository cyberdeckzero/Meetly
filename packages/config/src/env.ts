import { existsSync, readFileSync } from "node:fs";
import { dirname, join, parse as parsePath } from "node:path";
import { parse as parseDotenv } from "dotenv";
import { z } from "zod";

const envSchema = z
  .object({
    DATABASE_URL: z.url(),
    REDIS_URL: z.string().url().default("redis://localhost:6379"),
    OLLAMA_BASE_URL: z.string().url().default("http://localhost:11434"),
    OLLAMA_API_KEY: z.string().min(1).optional(),
    OLLAMA_MODEL: z.string().min(1).default("gemma4:latest"),
    OLLAMA_SUMMARY_MODEL: z.string().min(1).default("gemma4:31b-cloud"),
    OLLAMA_ANSWER_MODEL: z.string().min(1).default("gemma4:31b-cloud"),
    OPENROUTER_API_KEY: z.string().min(1).optional(),
    OPENROUTER_MODEL: z.string().min(1).default("google/gemini-2.5-flash"),
    GEMINI_API_KEY: z.string().min(1).optional(),
    GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(1).optional(),
    GEMINI_MODEL: z.string().min(1).default("gemini-2.5-flash"),
    AI_SUMMARY_PROVIDER: z.enum(["ollama", "openrouter", "gemini"]).optional(),
    AI_SUMMARY_MODEL: z.string().min(1).optional(),
    AI_ANSWER_PROVIDER: z.enum(["ollama", "openrouter", "gemini"]).optional(),
    AI_ANSWER_MODEL: z.string().min(1).optional(),
    AI_EMBEDDING_PROVIDER: z.enum(["huggingface"]).default("huggingface"),
    AI_EMBEDDING_MODEL: z.string().min(1).optional(),
    AI_EMBEDDING_DIMENSIONS: z.coerce.number().int().positive().default(384),
    HUGGINGFACE_API_KEY: z.string().min(1),
    EMBEDDING_MODEL: z.string().min(1).default("BAAI/bge-small-en-v1.5"),
    BETTER_AUTH_SECRET: z.string().min(32).optional(),
    BETTER_AUTH_URL: z.string().url().default("http://localhost:3000"),
    BETTER_AUTH_TRUSTED_ORIGINS: z.string().optional(),
  });

export type AppEnv = z.infer<typeof envSchema>;

export function parseAppEnv(input: Record<string, string | undefined>) {
  const normalizedInput = Object.fromEntries(
    Object.entries(input).map(([key, value]) => [key, value?.trim() ? value : undefined]),
  ) as Record<string, string | undefined>;
  const geminiApiKey =
    normalizedInput.GEMINI_API_KEY ?? normalizedInput.GOOGLE_GENERATIVE_AI_API_KEY;

  return envSchema.parse({
    ...normalizedInput,
    GEMINI_API_KEY: geminiApiKey,
    GOOGLE_GENERATIVE_AI_API_KEY:
      normalizedInput.GOOGLE_GENERATIVE_AI_API_KEY ?? geminiApiKey,
  });
}

let cachedEnv: AppEnv | null = null;
let envFilesLoaded = false;

function getAncestorDirectories(startDirectory: string) {
  const directories: string[] = [];
  let currentDirectory = startDirectory;

  while (true) {
    directories.unshift(currentDirectory);

    const parentDirectory = dirname(currentDirectory);
    if (parentDirectory === currentDirectory) {
      return directories;
    }

    currentDirectory = parentDirectory;
  }
}

export function loadAppEnvFiles(startDirectory = process.cwd()) {
  if (envFilesLoaded) {
    return;
  }

  const loadedValues: Record<string, string> = {};

  for (const directory of getAncestorDirectories(startDirectory)) {
    for (const fileName of [".env", ".env.local"]) {
      const filePath = join(directory, fileName);

      if (existsSync(filePath)) {
        Object.assign(loadedValues, parseDotenv(readFileSync(filePath)));
      }
    }

    if (parsePath(directory).base === "node_modules") {
      break;
    }
  }

  for (const [key, value] of Object.entries(loadedValues)) {
    process.env[key] ??= value;
  }

  envFilesLoaded = true;
}

export function getAppEnv() {
  loadAppEnvFiles();
  cachedEnv ??= parseAppEnv(process.env);
  if (cachedEnv.GEMINI_API_KEY) {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ??= cachedEnv.GEMINI_API_KEY;
  }
  return cachedEnv;
}
