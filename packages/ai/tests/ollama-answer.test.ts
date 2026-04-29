import { beforeEach, expect, test, vi } from "vitest";

const fetchMock = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  vi.resetModules();
  process.env.DATABASE_URL = "postgresql://user:pass@example.com/db";
  process.env.HUGGINGFACE_API_KEY = "hf-test-key";
  process.env.OLLAMA_BASE_URL = "http://localhost:11434";
  process.env.OLLAMA_ANSWER_MODEL = "gemma4:31b-cloud";
  globalThis.fetch = fetchMock;
});

test("answerMeetingQuestion uses Ollama Gemma for the final RAG answer", async () => {
  fetchMock.mockResolvedValue({
    ok: true,
    json: async () => ({
      message: {
        content: JSON.stringify({
          answer: "Hosts should use co-host instead of transferring host.",
          status: "grounded",
          confidence: "high",
          citations: [
            {
              id: "doc-1",
              quote: "co host is always the best thing to do",
            },
          ],
        }),
      },
    }),
  });

  const { answerMeetingQuestion } = await import("../src/answer-meeting-question");
  const answer = await answerMeetingQuestion({
    question: "What should hosts remember?",
    context: [
      {
        id: "doc-1",
        kind: "transcript_chunk",
        content: "co host is always the best thing to do",
      },
    ],
  });

  expect(fetchMock).toHaveBeenCalledWith(
    "http://localhost:11434/api/chat",
    expect.objectContaining({
      method: "POST",
      headers: { "content-type": "application/json" },
      body: expect.stringContaining('"model":"gemma4:31b-cloud"'),
    }),
  );
  expect(answer.status).toBe("grounded");
  expect(answer.confidence).toBe("high");
  expect(answer.citations[0]?.id).toBe("doc-1");
});

test("answerMeetingQuestion sends Ollama API key only to direct Ollama cloud host", async () => {
  process.env.OLLAMA_BASE_URL = "https://ollama.com";
  process.env.OLLAMA_API_KEY = "ollama-test-key";
  process.env.OLLAMA_ANSWER_MODEL = "gemini-3-flash-preview";
  fetchMock.mockResolvedValue({
    ok: true,
    json: async () => ({
      message: {
        content: JSON.stringify({
          answer: "Hosts should use co-host.",
          status: "grounded",
          confidence: "medium",
          citations: [],
        }),
      },
    }),
  });

  const { answerMeetingQuestion } = await import("../src/answer-meeting-question");
  await answerMeetingQuestion({
    question: "What should hosts remember?",
    context: [
      {
        id: "doc-1",
        kind: "transcript_chunk",
        content: "co host is always the best thing to do",
      },
    ],
  });

  expect(fetchMock).toHaveBeenCalledWith(
    "https://ollama.com/api/chat",
    expect.objectContaining({
      headers: {
        "content-type": "application/json",
        authorization: "Bearer ollama-test-key",
      },
      body: expect.stringContaining('"model":"gemini-3-flash-preview"'),
    }),
  );
});

test("answerMeetingQuestion normalizes legacy citation fields from model JSON", async () => {
  fetchMock.mockResolvedValue({
    ok: true,
    json: async () => ({
      message: {
        content: JSON.stringify({
          answer: "Bob owns the budget follow-up.",
          answerStatus: "grounded",
          confidence: "high",
          citations: [
            {
              sourceDocumentId: "doc-1",
              sourceRef: null,
              supportingQuote: "Bob will send the budget follow-up tomorrow.",
            },
          ],
        }),
      },
    }),
  });

  const { answerMeetingQuestion } = await import("../src/answer-meeting-question");
  const answer = await answerMeetingQuestion({
    question: "Who owns the budget follow-up?",
    context: [
      {
        id: "doc-1",
        kind: "transcript_chunk",
        content: "Alice said Bob will send the budget follow-up tomorrow.",
      },
    ],
  });

  expect(answer).toEqual({
    answer: "Bob owns the budget follow-up.",
    status: "grounded",
    confidence: "high",
    citations: [
      {
        id: "doc-1",
        quote: "Bob will send the budget follow-up tomorrow.",
      },
    ],
  });
});

test("answerMeetingQuestion limits model citations to the public answer contract", async () => {
  fetchMock.mockResolvedValue({
    ok: true,
    json: async () => ({
      message: {
        content: JSON.stringify({
          status: "grounded",
          answer: "Several meetings mention budget follow-ups.",
          confidence: "medium",
          citations: Array.from({ length: 8 }, (_, index) => ({
            id: `doc-${index + 1}`,
            quote: `supporting quote ${index + 1}`,
          })),
        }),
      },
    }),
  });

  const { answerMeetingQuestion } = await import("../src/answer-meeting-question");
  const answer = await answerMeetingQuestion({
    question: "What budget follow-ups were mentioned?",
    context: Array.from({ length: 8 }, (_, index) => ({
      id: `doc-${index + 1}`,
      kind: "summary",
      content: `supporting quote ${index + 1}`,
    })),
  });

  expect(answer.citations).toHaveLength(6);
  expect(answer.citations.map((citation) => citation.id)).toEqual([
    "doc-1",
    "doc-2",
    "doc-3",
    "doc-4",
    "doc-5",
    "doc-6",
  ]);
});
