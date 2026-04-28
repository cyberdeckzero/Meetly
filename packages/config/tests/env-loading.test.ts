import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test, vi } from "vitest";

const originalCwd = process.cwd();
const originalEnv = { ...process.env };
let tempRoot: string | null = null;

afterEach(() => {
  process.chdir(originalCwd);
  process.env = { ...originalEnv };
  vi.resetModules();

  if (tempRoot) {
    rmSync(tempRoot, { recursive: true, force: true });
    tempRoot = null;
  }
});

test("getAppEnv loads repo-level .env.local when called from an app workspace", async () => {
  tempRoot = mkdtempSync(join(tmpdir(), "meeting-config-"));
  const appDir = join(tempRoot, "apps", "api");
  mkdirSync(appDir, { recursive: true });
  writeFileSync(
    join(tempRoot, ".env.local"),
    [
      "DATABASE_URL=postgresql://user:pass@localhost:5432/meeting_test",
      "REDIS_URL=redis://localhost:6379",
      "OLLAMA_API_KEY=test-ollama-key",
      "OPENROUTER_API_KEY=test-openrouter-key",
      "OPENROUTER_MODEL=google/gemini-2.5-flash",
      "GEMINI_API_KEY=test-gemini-key",
      "GEMINI_MODEL=gemini-2.5-flash",
      "HUGGINGFACE_API_KEY=hf-test-key",
      "EMBEDDING_MODEL=BAAI/bge-small-en-v1.5",
    ].join("\n"),
  );

  delete process.env.DATABASE_URL;
  delete process.env.REDIS_URL;
  delete process.env.OLLAMA_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
  delete process.env.OPENROUTER_MODEL;
  delete process.env.GEMINI_API_KEY;
  delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  delete process.env.GEMINI_MODEL;
  delete process.env.HUGGINGFACE_API_KEY;
  delete process.env.EMBEDDING_MODEL;
  process.chdir(appDir);

  const { getAppEnv } = await import("../src/env");

  expect(getAppEnv()).toMatchObject({
    DATABASE_URL: "postgresql://user:pass@localhost:5432/meeting_test",
    REDIS_URL: "redis://localhost:6379",
    OLLAMA_API_KEY: "test-ollama-key",
    OPENROUTER_API_KEY: "test-openrouter-key",
    GEMINI_API_KEY: "test-gemini-key",
    HUGGINGFACE_API_KEY: "hf-test-key",
    EMBEDDING_MODEL: "BAAI/bge-small-en-v1.5",
  });
});
