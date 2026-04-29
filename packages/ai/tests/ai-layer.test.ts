import { beforeEach, expect, test, vi } from "vitest";

const fetchMock = vi.fn();
const generateObjectMock = vi.fn();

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

vi.mock("ai", () => ({
  generateObject: generateObjectMock,
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.resetModules();
  process.env.DATABASE_URL = "postgresql://user:pass@example.com/db";
  process.env.HUGGINGFACE_API_KEY = "hf-test-key";
  process.env.AI_SUMMARY_PROVIDER = "";
  process.env.AI_SUMMARY_MODEL = "";
  process.env.AI_ANSWER_PROVIDER = "";
  process.env.AI_ANSWER_MODEL = "";
  process.env.AI_EMBEDDING_PROVIDER = "";
  process.env.AI_EMBEDDING_MODEL = "";
  process.env.OPENAI_API_KEY = "";
  process.env.OPENAI_BASE_URL = "";
  process.env.OPENAI_EMBEDDING_MODEL = "";
  process.env.OLLAMA_BASE_URL = "http://localhost:11434";
  process.env.OLLAMA_SUMMARY_MODEL = "";
  process.env.OLLAMA_ANSWER_MODEL = "";
  process.env.OPENROUTER_API_KEY = "";
  process.env.OPENROUTER_MODEL = "";
  process.env.GEMINI_API_KEY = "";
  process.env.GEMINI_MODEL = "";
  globalThis.fetch = fetchMock;
});

test("OpenAI-compatible embedding provider uses the embeddings API", async () => {
  process.env.AI_EMBEDDING_PROVIDER = "openai";
  process.env.AI_EMBEDDING_MODEL = "text-embedding-3-small";
  process.env.OPENAI_API_KEY = "openai-key";
  process.env.OPENAI_BASE_URL = "https://api.openai.test/v1";
  process.env.AI_EMBEDDING_DIMENSIONS = "2";
  fetchMock.mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      data: [{ embedding: [3, 4] }],
    }),
  });

  const { embedQuery } = await import("../src/embed-documents");
  await expect(embedQuery("Budget follow-up")).resolves.toEqual([0.6, 0.8]);

  expect(fetchMock).toHaveBeenCalledWith(
    "https://api.openai.test/v1/embeddings",
    expect.objectContaining({
      method: "POST",
      headers: expect.objectContaining({
        authorization: "Bearer openai-key",
      }),
      body: JSON.stringify({
        model: "text-embedding-3-small",
        input: ["Budget follow-up"],
      }),
    }),
  );
});

test("createMeetingAiLayer accepts custom generation and embedding providers", async () => {
  const { createMeetingAiLayer } = await import("../src/ai-layer");
  const layer = createMeetingAiLayer({
    summary: {
      generateJson: vi.fn(async () => ({
        executiveSummary: "Custom summary.",
        keyDecisions: [],
        classifiedItems: [],
        actionItems: [],
      })),
    },
    answer: {
      generateJson: vi.fn(async () => ({
        status: "grounded",
        answer: "Use the custom answer model.",
        citations: [],
        confidence: "high",
      })),
    },
    embeddings: {
      dimension: 2,
      embedTexts: vi.fn(async (texts: string[]) => texts.map((_, index) => [index + 1, 0])),
    },
  });

  await expect(layer.summarizeTranscript("Transcript")).resolves.toMatchObject({
    executiveSummary: "Custom summary.",
  });
  await expect(
    layer.answerQuestion({
      question: "What happened?",
      context: [{ id: "doc-1", kind: "summary", content: "Custom summary." }],
    }),
  ).resolves.toMatchObject({
    answer: "Use the custom answer model.",
  });
  await expect(layer.embedTexts(["first", "second"])).resolves.toEqual([
    [1, 0],
    [2, 0],
  ]);
});

test("summarizeMeeting and answerMeetingQuestion use generic AI env model names", async () => {
  process.env.AI_SUMMARY_PROVIDER = "ollama";
  process.env.AI_SUMMARY_MODEL = "summary-model";
  process.env.AI_ANSWER_PROVIDER = "ollama";
  process.env.AI_ANSWER_MODEL = "answer-model";

  fetchMock
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: {
          content: JSON.stringify({
            executiveSummary: "Generic summary model was used.",
            keyDecisions: [],
            classifiedItems: [],
            actionItems: [],
          }),
        },
      }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: {
          content: JSON.stringify({
            status: "grounded",
            answer: "Generic answer model was used.",
            citations: [],
            confidence: "medium",
          }),
        },
      }),
    });

  const { summarizeMeeting } = await import("../src/summarize-meeting");
  const { answerMeetingQuestion } = await import("../src/answer-meeting-question");

  await summarizeMeeting({ transcript: "Budget was reviewed." });
  await answerMeetingQuestion({
    question: "What was reviewed?",
    context: [{ id: "doc-1", kind: "summary", content: "Budget was reviewed." }],
  });

  expect(fetchMock).toHaveBeenNthCalledWith(
    1,
    "http://localhost:11434/api/chat",
    expect.objectContaining({
      body: expect.stringContaining('"model":"summary-model"'),
    }),
  );
  expect(fetchMock).toHaveBeenNthCalledWith(
    2,
    "http://localhost:11434/api/chat",
    expect.objectContaining({
      body: expect.stringContaining('"model":"answer-model"'),
    }),
  );
});

test("OpenRouter summary provider falls back to OPENROUTER_MODEL when AI_SUMMARY_MODEL is unset", async () => {
  process.env.AI_SUMMARY_PROVIDER = "openrouter";
  process.env.OPENROUTER_API_KEY = "openrouter-key";
  process.env.OPENROUTER_MODEL = "provider-summary-model";

  generateObjectMock.mockResolvedValueOnce({
    object: {
      executiveSummary: "OpenRouter summary model was used.",
      keyDecisions: [],
      classifiedItems: [],
      actionItems: [],
    },
  });

  const { summarizeMeeting } = await import("../src/summarize-meeting");
  await summarizeMeeting({ transcript: "Budget was reviewed." });

  expect(generateObjectMock).toHaveBeenCalledWith(
    expect.objectContaining({
      model: expect.objectContaining({
        provider: "openrouter",
        modelId: "provider-summary-model",
      }),
    }),
  );
});

test("setMeetingAiLayer lets high-level helpers use caller-provided providers", async () => {
  const { createMeetingAiLayer, setMeetingAiLayer } = await import("../src/ai-layer");
  const layer = createMeetingAiLayer({
    summary: {
      generateJson: vi.fn(async () => ({
        executiveSummary: "Injected summary.",
        keyDecisions: [],
        classifiedItems: [],
        actionItems: [],
      })),
    },
    answer: {
      generateJson: vi.fn(async () => ({
        status: "not_found",
        answer: "No answer.",
        citations: [],
        confidence: "low",
      })),
    },
    embeddings: {
      dimension: 2,
      embedTexts: vi.fn(async () => [[1, 0]]),
    },
  });

  setMeetingAiLayer(layer);

  try {
    const { summarizeMeeting } = await import("../src/summarize-meeting");
    await expect(summarizeMeeting({ transcript: "Injected transcript." })).resolves.toMatchObject({
      executiveSummary: "Injected summary.",
    });
  } finally {
    setMeetingAiLayer(null);
  }
});
