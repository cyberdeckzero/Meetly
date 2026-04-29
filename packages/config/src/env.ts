import { createRequire } from "node:module";
import { z } from "zod";

const require = createRequire(import.meta.url);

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
    AI_EMBEDDING_PROVIDER: z.enum(["huggingface", "openai"]).default("huggingface"),
    AI_EMBEDDING_MODEL: z.string().min(1).optional(),
    AI_EMBEDDING_DIMENSIONS: z.coerce.number().int().positive().default(384),
    HUGGINGFACE_API_KEY: z.string().min(1).optional(),
    EMBEDDING_MODEL: z.string().min(1).default("BAAI/bge-small-en-v1.5"),
    OPENAI_API_KEY: z.string().min(1).optional(),
    OPENAI_BASE_URL: z.string().url().default("https://api.openai.com/v1"),
    OPENAI_EMBEDDING_MODEL: z.string().min(1).default("text-embedding-3-small"),
    BETTER_AUTH_SECRET: z.string().min(32).optional(),
    BETTER_AUTH_URL: z.string().url().default("http://localhost:3000"),
    BETTER_AUTH_TRUSTED_ORIGINS: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    if (env.AI_EMBEDDING_PROVIDER === "huggingface" && !env.HUGGINGFACE_API_KEY) {
      ctx.addIssue({
        code: "custom",
        path: ["HUGGINGFACE_API_KEY"],
        message: "HUGGINGFACE_API_KEY is required when AI_EMBEDDING_PROVIDER=huggingface.",
      });
    }

    if (env.AI_EMBEDDING_PROVIDER === "openai" && !env.OPENAI_API_KEY) {
      ctx.addIssue({
        code: "custom",
        path: ["OPENAI_API_KEY"],
        message: "OPENAI_API_KEY is required when AI_EMBEDDING_PROVIDER=openai.",
      });
    }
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

function getAncestorDirectories(startDirectory: string, dirname: typeof import("node:path").dirname) {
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

  const { existsSync, readFileSync } = require("node:fs") as typeof import("node:fs");
  const { dirname, join, parse: parsePath } = require("node:path") as typeof import("node:path");
  const { parse: parseDotenv } = require("dotenv") as typeof import("dotenv");
  const loadedValues: Record<string, string> = {};

  for (const directory of getAncestorDirectories(startDirectory, dirname)) {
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
