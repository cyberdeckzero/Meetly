import { beforeEach, describe, expect, test, vi } from "vitest";

const createMeeting = vi.fn();
const findMeetingById = vi.fn();
const saveMeetingIntelligence = vi.fn();
const updateMeetingStatus = vi.fn();
const summarizeMeeting = vi.fn();
const embedDocuments = vi.fn();
const extractTranscriptFromUpload = vi.fn();
const chunkTranscript = vi.fn();

vi.mock("@meeting-intelligence/db", () => ({
  createMeeting,
  findMeetingById,
  saveMeetingIntelligence,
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

describe("processMeetingUpload", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    createMeeting.mockResolvedValue({ id: "meeting-1" });
    extractTranscriptFromUpload.mockResolvedValue("Transcript");
    summarizeMeeting.mockResolvedValue({
      executiveSummary: "Budget was reviewed.",
      keyDecisions: ["Budget approved"],
      actionItems: [],
    });
    chunkTranscript.mockReturnValue([
      {
        chunkIndex: 0,
        sourceRef: "transcript:1",
        content: "Transcript content",
      },
    ]);
    findMeetingById.mockResolvedValue({ id: "meeting-1", status: "ready" });
  });

  test("fails before persistence when embeddings do not cover every document", async () => {
    embedDocuments.mockResolvedValue([[0.1, 0.2]]);
    const { processMeetingUpload } = await import("../src/server/services/meeting-intelligence");

    await expect(
      processMeetingUpload({
        file: new File(["notes"], "notes.txt", { type: "text/plain" }),
      }),
    ).rejects.toThrow("Embedding provider returned 1 embeddings for 3 documents.");

    expect(saveMeetingIntelligence).not.toHaveBeenCalled();
    expect(updateMeetingStatus).toHaveBeenCalledWith({
      meetingId: "meeting-1",
      status: "failed",
    });
  });
});
