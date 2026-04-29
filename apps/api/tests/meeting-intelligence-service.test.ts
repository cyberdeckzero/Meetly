import { beforeEach, describe, expect, test, vi } from "vitest";

const createMeeting = vi.fn();
const findMeetingByIdForProcessing = vi.fn();
const saveMeetingIntelligence = vi.fn();
const saveMeetingSummary = vi.fn();
const updateMeetingStatus = vi.fn();
const summarizeMeeting = vi.fn();
const embedDocuments = vi.fn();
const extractTranscriptFromUpload = vi.fn();
const chunkTranscript = vi.fn();

vi.mock("@meeting-intelligence/db", () => ({
  createMeeting,
  findMeetingByIdForProcessing,
  saveMeetingIntelligence,
  saveMeetingSummary,
  updateMeetingStatus,
}));

vi.mock("@meeting-intelligence/ai", () => ({
  summarizeMeeting,
  embedDocuments,
}));

vi.mock("../src/server/parsers", () => ({
  extractTranscriptFromUpload,
}));

vi.mock("../src/server/retrieval/chunk-transcript", () => ({
  chunkTranscript,
}));

describe("meeting intelligence service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    createMeeting.mockResolvedValue({ id: "meeting-1" });
    extractTranscriptFromUpload.mockResolvedValue("Transcript");
    summarizeMeeting.mockResolvedValue({
      executiveSummary: "Budget was reviewed.",
      keyDecisions: [
        {
          decision: "Budget approved",
          owner: "Finance",
          sourceQuote: "budget approved",
          confidence: "high",
        },
      ],
      classifiedItems: [],
      actionItems: [],
    });
    chunkTranscript.mockReturnValue([
      {
        chunkIndex: 0,
        sourceRef: "transcript:1",
        content: "Transcript content",
      },
    ]);
    findMeetingByIdForProcessing.mockResolvedValue({ id: "meeting-1", status: "ready" });
  });

  test("fails before persistence when embeddings do not cover every document", async () => {
    embedDocuments.mockResolvedValue([[0.1, 0.2]]);
    const { processMeetingUpload } = await import("../src/server/services/meeting-intelligence");

    await expect(
      processMeetingUpload({
        file: new File(["notes"], "notes.txt", { type: "text/plain" }),
        userId: "user-1",
      }),
    ).rejects.toThrow("Embedding provider returned 1 embeddings for 3 documents.");

    expect(saveMeetingIntelligence).not.toHaveBeenCalled();
    expect(saveMeetingSummary).toHaveBeenCalledWith({
      meetingId: "meeting-1",
      summary: {
        executiveSummary: "Budget was reviewed.",
        keyDecisions: [
          {
            decision: "Budget approved",
            owner: "Finance",
            sourceQuote: "budget approved",
            confidence: "high",
          },
        ],
        classifiedItems: [],
        actionItems: [],
      },
    });
    expect(updateMeetingStatus).toHaveBeenCalledWith({
      meetingId: "meeting-1",
      status: "failed",
    });
  });

  test("creates a meeting from upload before background processing starts", async () => {
    const { createMeetingFromUpload } = await import(
      "../src/server/services/meeting-intelligence"
    );

    await expect(
      createMeetingFromUpload({
        file: new File(["notes"], "notes.txt", { type: "text/plain" }),
        userId: "user-1",
      }),
    ).resolves.toEqual({ id: "meeting-1" });

    expect(createMeeting).toHaveBeenCalledWith({
      userId: "user-1",
      title: "notes",
      sourceFileName: "notes.txt",
      sourceFileType: "text/plain",
      transcript: "Transcript",
    });
    expect(summarizeMeeting).not.toHaveBeenCalled();
    expect(embedDocuments).not.toHaveBeenCalled();
  });
});
