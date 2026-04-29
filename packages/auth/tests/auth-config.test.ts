import { describe, expect, test, vi } from "vitest";

vi.mock("@meeting-intelligence/db", () => ({
  getDb: vi.fn(() => ({})),
  authSchema: {},
}));

describe("auth package", () => {
  test("exports a Better Auth handler and server session helper", async () => {
    process.env.DATABASE_URL = "postgresql://user:pass@example.com/db";
    process.env.HUGGINGFACE_API_KEY = "hf-test-key";
    process.env.BETTER_AUTH_SECRET = "test-secret-with-at-least-32-characters";
    process.env.BETTER_AUTH_URL = "http://localhost:3000";

    const { auth, getSessionFromHeaders } = await import("../src/index");

    expect(auth.handler).toEqual(expect.any(Function));
    expect(getSessionFromHeaders).toEqual(expect.any(Function));
  });
});
