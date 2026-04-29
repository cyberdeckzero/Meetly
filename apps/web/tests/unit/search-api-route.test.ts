import { afterEach, expect, test, vi } from "vitest";

vi.mock("@/lib/api", () => ({
  jsonResponse: (body: unknown, init: ResponseInit = {}) =>
    new Response(JSON.stringify(body), {
      ...init,
      headers: {
        "content-type": "application/json",
        ...Object.fromEntries(new Headers(init.headers).entries()),
      },
    }),
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test("POST /api/search proxies deep research requests to the API app", async () => {
  vi.stubEnv("API_URL", "http://api.test");
  const fetchMock = vi.fn().mockResolvedValue({
    status: 200,
    json: async () => ({
      answer: {
        status: "grounded",
        answer: "Budget follow-up belongs to Sarah.",
        citations: [],
        confidence: "high",
      },
    }),
  });
  globalThis.fetch = fetchMock as unknown as typeof fetch;

  const { POST } = await import("../../app/api/search/route");
  const response = await POST(
    new Request("http://localhost:3000/api/search", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: "session=abc",
      },
      body: JSON.stringify({ question: "Who owns the budget follow-up?" }),
    }),
  );

  await expect(response.json()).resolves.toEqual({
    answer: {
      status: "grounded",
      answer: "Budget follow-up belongs to Sarah.",
      citations: [],
      confidence: "high",
    },
  });
  expect(response.status).toBe(200);
  expect(fetchMock).toHaveBeenCalledWith("http://api.test/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      cookie: "session=abc",
    },
    body: JSON.stringify({ question: "Who owns the budget follow-up?" }),
  });
});
