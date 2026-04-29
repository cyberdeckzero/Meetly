import { describe, expect, test, vi } from "vitest";

const getSession = vi.fn();

vi.mock("better-auth", () => ({
  betterAuth: vi.fn(() => ({
    handler: vi.fn(),
    api: {
      getSession,
    },
  })),
}));

vi.mock("better-auth/adapters/drizzle", () => ({
  drizzleAdapter: vi.fn(() => ({})),
}));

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

  test("getSessionFromHeaders returns null when session lookup fails", async () => {
    vi.resetModules();
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    getSession.mockRejectedValueOnce(new Error("Failed query: select from session"));
    process.env.DATABASE_URL = "postgresql://user:pass@example.com/db";
    process.env.HUGGINGFACE_API_KEY = "hf-test-key";
    process.env.BETTER_AUTH_SECRET = "test-secret-with-at-least-32-characters";
    process.env.BETTER_AUTH_URL = "http://localhost:3000";

    const { getSessionFromHeaders } = await import("../src/index");

    await expect(getSessionFromHeaders(new Headers())).resolves.toBeNull();
    expect(errorSpy).toHaveBeenCalledWith(
      "Unable to load auth session.",
      "Failed query: select from session",
    );
    errorSpy.mockRestore();
  });
});
