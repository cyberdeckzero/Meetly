import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
});

test("buildApiUrl defaults to the standalone local API app", async () => {
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "");
  const { buildApiUrl } = await import("@/src/lib/api-client");

  expect(buildApiUrl("/meetings")).toBe("http://localhost:3001/meetings");
});

test("buildApiUrl respects configured API hosts", async () => {
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.example.com/");
  vi.resetModules();
  const { buildApiUrl } = await import("@/src/lib/api-client");

  expect(buildApiUrl("search")).toBe("https://api.example.com/search");
});
