import { parseAppEnv } from "@meeting-intelligence/config";
import { afterEach, vi } from "vitest";

vi.mock("@openrouter/ai-sdk-provider", () => ({
  createOpenRouter:
    ({ apiKey }: { apiKey: string }) =>
    (modelId: string) => ({
      provider: "openrouter",
      apiKey,
      modelId,
    }),
}));

vi.mock("@ai-sdk/google", () => ({
  google: (modelId: string) => ({
    provider: "gemini",
    modelId,
  }),
}));

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
  vi.resetModules();
});

function setBaseProviderEnv() {
  process.env.DATABASE_URL = "postgresql://user:pass@example.com/db";
  process.env.REDIS_URL = "redis://localhost:6379";
  process.env.OLLAMA_API_KEY = "";
  process.env.OPENROUTER_API_KEY = "";
  process.env.OPENROUTER_MODEL = "";
  process.env.GEMINI_API_KEY = "";
  process.env.GOOGLE_GENERATIVE_AI_API_KEY = "";
  process.env.GEMINI_MODEL = "";
  process.env.HUGGINGFACE_API_KEY = "hf-test-key";
  process.env.EMBEDDING_MODEL = "";
}

test("parseAppEnv matches the no-auth app contract", () => {
  const env = parseAppEnv({
    DATABASE_URL: "postgresql://user:pass@example.com/db",
    REDIS_URL: "redis://localhost:6379",
    OLLAMA_API_KEY: "ollama-key",
    OPENROUTER_API_KEY: "openrouter-key",
    GEMINI_API_KEY: "gemini-key",
    HUGGINGFACE_API_KEY: "hf-test-key",
  });

  expect(env.OPENROUTER_API_KEY).toBe("openrouter-key");
  expect(env.GEMINI_API_KEY).toBe("gemini-key");
  expect(env.HUGGINGFACE_API_KEY).toBe("hf-test-key");
  expect(env.OLLAMA_API_KEY).toBe("ollama-key");
});

test("parseAppEnv does not require Gemini when OpenRouter is configured", () => {
  const env = parseAppEnv({
    DATABASE_URL: "postgresql://user:pass@example.com/db",
    REDIS_URL: "redis://localhost:6379",
    OPENROUTER_API_KEY: "openrouter-key",
    HUGGINGFACE_API_KEY: "hf-test-key",
  });

  expect(env.OPENROUTER_API_KEY).toBe("openrouter-key");
  expect(env.GEMINI_API_KEY).toBeUndefined();
});

test("parseAppEnv requires Hugging Face for RAG embeddings", () => {
  expect(() =>
    parseAppEnv({
      DATABASE_URL: "postgresql://user:pass@example.com/db",
      REDIS_URL: "redis://localhost:6379",
      OPENROUTER_API_KEY: "openrouter-key",
    }),
  ).toThrow(/HUGGINGFACE_API_KEY/);
});

test("parseAppEnv allows OpenAI-compatible embeddings without Hugging Face", () => {
  const env = parseAppEnv({
    DATABASE_URL: "postgresql://user:pass@example.com/db",
    REDIS_URL: "redis://localhost:6379",
    OPENROUTER_API_KEY: "openrouter-key",
    AI_EMBEDDING_PROVIDER: "openai",
    OPENAI_API_KEY: "openai-key",
    AI_EMBEDDING_DIMENSIONS: "1536",
  });

  expect(env.AI_EMBEDDING_PROVIDER).toBe("openai");
  expect(env.OPENAI_API_KEY).toBe("openai-key");
});

test("getPrimaryLanguageModel returns OpenRouter first for the main app", async () => {
  setBaseProviderEnv();
  process.env.OPENROUTER_API_KEY = "openrouter-key";
  process.env.GEMINI_API_KEY = "gemini-key";

  const { getPrimaryLanguageModel } = await import(
    "@meeting-intelligence/ai/provider"
  );
  const model = getPrimaryLanguageModel();

  expect(model).toMatchObject({
    provider: "openrouter",
    modelId: "google/gemini-2.5-flash",
  });
});

test("getFallbackLanguageModels returns Gemini when both providers are configured", async () => {
  setBaseProviderEnv();
  process.env.OPENROUTER_API_KEY = "openrouter-key";
  process.env.GEMINI_API_KEY = "gemini-key";

  const { getFallbackLanguageModels } = await import(
    "@meeting-intelligence/ai/provider"
  );
  const models = getFallbackLanguageModels();

  expect(models).toHaveLength(1);
  expect(models[0]).toMatchObject({
    modelId: "gemini-2.5-flash",
  });
});

test("getPrimaryLanguageModel falls back to Gemini when OpenRouter is not configured", async () => {
  setBaseProviderEnv();
  process.env.GEMINI_API_KEY = "gemini-key";

  const { getPrimaryLanguageModel } = await import(
    "@meeting-intelligence/ai/provider"
  );
  const model = getPrimaryLanguageModel();

  expect(model).toMatchObject({
    modelId: "gemini-2.5-flash",
  });
});
