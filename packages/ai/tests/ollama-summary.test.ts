import { beforeEach, expect, test, vi } from "vitest";

const fetchMock = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  vi.resetModules();
  process.env.DATABASE_URL = "postgresql://user:pass@example.com/db";
  process.env.HUGGINGFACE_API_KEY = "hf-test-key";
  process.env.OPENROUTER_API_KEY = "";
  process.env.GEMINI_API_KEY = "";
  process.env.OLLAMA_BASE_URL = "http://localhost:11434";
  process.env.OLLAMA_SUMMARY_MODEL = "gemma4:31b-cloud";
  globalThis.fetch = fetchMock;
});

test("summarizeMeeting uses Ollama for transcript summarization", async () => {
  fetchMock.mockResolvedValue({
    ok: true,
    json: async () => ({
      message: {
        content: JSON.stringify({
          executiveSummary: "The board reviewed safety warnings.",
          keyDecisions: [
            {
              decision: "Continue warning review",
              owner: "Board staff",
              sourceQuote: "reviewed safety warnings",
              confidence: "high",
            },
          ],
          classifiedItems: [
            {
              type: "risk",
              text: "Safety warnings may need clearer language.",
              owner: "Board staff",
              sourceQuote: "safety warnings",
              confidence: "medium",
            },
          ],
          actionItems: [
            {
              owner: "Board staff",
              task: "Prepare updated warning language",
              deadline: "unspecified",
              deadlineType: "unspecified",
              status: "open",
              sourceQuote: "fancy new warnings",
              confidence: "high",
            },
          ],
        }),
      },
    }),
  });

  const { summarizeMeeting } = await import("../src/summarize-meeting");
  const summary = await summarizeMeeting({
    transcript: "Manhattan Community Board 3 discussed fancy new warnings.",
  });

  expect(fetchMock).toHaveBeenCalledWith(
    "http://localhost:11434/api/chat",
    expect.objectContaining({
      method: "POST",
      headers: { "content-type": "application/json" },
      body: expect.stringContaining('"model":"gemma4:31b-cloud"'),
    }),
  );
  expect(summary.executiveSummary).toBe("The board reviewed safety warnings.");
  expect(summary.keyDecisions[0]?.decision).toBe("Continue warning review");
  expect(summary.classifiedItems[0]?.type).toBe("risk");
});

test("summarizeMeeting sends Ollama API key only to direct Ollama cloud host", async () => {
  process.env.OLLAMA_BASE_URL = "https://ollama.com";
  process.env.OLLAMA_API_KEY = "ollama-test-key";
  process.env.OLLAMA_SUMMARY_MODEL = "gemini-3-flash-preview";
  fetchMock.mockResolvedValue({
    ok: true,
    json: async () => ({
      message: {
        content: JSON.stringify({
          executiveSummary: "The board reviewed safety warnings.",
          keyDecisions: [],
          classifiedItems: [],
          actionItems: [],
        }),
      },
    }),
  });

  const { summarizeMeeting } = await import("../src/summarize-meeting");
  await summarizeMeeting({
    transcript: "Manhattan Community Board 3 discussed fancy new warnings.",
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

test("summarizeMeeting chunks long transcripts before calling Ollama", async () => {
  fetchMock
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: {
          content: JSON.stringify({
            executiveSummary: "First half.",
            keyDecisions: [
              {
                decision: "First decision",
                owner: "Team",
                sourceQuote: "first decision",
                confidence: "high",
              },
            ],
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
            executiveSummary: "Second half.",
            keyDecisions: [
              {
                decision: "Second decision",
                owner: "Team",
                sourceQuote: "second decision",
                confidence: "medium",
              },
            ],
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
            executiveSummary: "Merged summary.",
            keyDecisions: [
              {
                decision: "First decision",
                owner: "Team",
                sourceQuote: "first decision",
                confidence: "high",
              },
              {
                decision: "Second decision",
                owner: "Team",
                sourceQuote: "second decision",
                confidence: "medium",
              },
            ],
            classifiedItems: [],
            actionItems: [],
          }),
        },
      }),
    });

  const longTranscript = `${"First topic. ".repeat(500)} ${"Second topic. ".repeat(500)}`;

  const { summarizeMeeting } = await import("../src/summarize-meeting");
  const summary = await summarizeMeeting({ transcript: longTranscript });

  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(summary.executiveSummary).toBe("Merged summary.");
});

test("summarizeMeeting preserves all chunk action items when merge fails", async () => {
  const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => undefined);

  fetchMock
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: {
          content: JSON.stringify({
            executiveSummary: "First part covered login guidance.",
            keyDecisions: [
              {
                decision: "Use browser login",
                owner: "Board members",
                sourceQuote: "Use browser login",
                confidence: "high",
              },
            ],
            classifiedItems: [
              {
                type: "instruction",
                text: "Use zoom.com to start meetings.",
                owner: "Board members",
                sourceQuote: "go to zoom.com",
                confidence: "high",
              },
            ],
            actionItems: [
              {
                owner: "Michael",
                task: "Send CB3 login information",
                deadline: "today",
                deadlineType: "explicit",
                status: "open",
                sourceQuote: "I'll send the login information",
                confidence: "high",
              },
            ],
          }),
        },
      }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: {
          content: JSON.stringify({
            executiveSummary: "Second part covered intro slides.",
            keyDecisions: [],
            classifiedItems: [
              {
                type: "follow_up",
                text: "Display the Zoom introduction guide.",
                owner: "Michael",
                suggestedBy: "Clint Smeltzer",
                committedBy: "Michael",
                sourceQuote: "I'll do that for the other two meetings this week.",
                confidence: "high",
              },
            ],
            actionItems: [
              {
                owner: "Michael",
                suggestedBy: "Clint Smeltzer",
                committedBy: "Michael",
                task: "Display the Zoom introduction guide",
                deadline: "this week",
                deadlineType: "explicit",
                status: "open",
                sourceQuote: "I'll do that for the other two meetings this week.",
                confidence: "high",
              },
            ],
          }),
        },
      }),
    })
    .mockResolvedValueOnce({
      ok: false,
      status: 503,
      text: async () => "merge service unavailable",
    });

  const longTranscript = `${"Login topic. ".repeat(500)} ${"Intro slide topic. ".repeat(500)}`;

  const { summarizeMeeting } = await import("../src/summarize-meeting");
  const summary = await summarizeMeeting({ transcript: longTranscript });

  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(summary.actionItems.map((item) => item.task)).toEqual([
    "Send CB3 login information",
    "Display the Zoom introduction guide",
  ]);
  expect(summary.classifiedItems.map((item) => item.text)).toEqual([
    "Use zoom.com to start meetings.",
    "Display the Zoom introduction guide.",
  ]);
  expect(warnSpy).toHaveBeenCalledWith(
    "Summary merge failed; preserving all chunk summaries with deterministic fallback.",
    expect.any(Error),
  );
});
