import { beforeEach, describe, expect, test, vi } from "vitest";

const embedQuery = vi.fn();
const answerMeetingQuestion = vi.fn();
const findMeetingById = vi.fn();
const searchMeetingDocuments = vi.fn();
const searchMeetingDocumentsAcrossMeetings = vi.fn();

vi.mock("@meeting-intelligence/ai", () => ({
  embedQuery,
  answerMeetingQuestion,
}));

vi.mock("@meeting-intelligence/db", () => ({
  findMeetingById,
  searchMeetingDocuments,
  searchMeetingDocumentsAcrossMeetings,
}));

describe("meeting question service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    embedQuery.mockResolvedValue([0.11, 0.22]);
    findMeetingById.mockResolvedValue({ id: "meeting-1", title: "Budget review" });
  });

  test("returns not_found without model generation when global retrieval has no documents", async () => {
    searchMeetingDocumentsAcrossMeetings.mockResolvedValue([]);
    const { answerQuestionAcrossMeetings } = await import(
      "../src/server/services/meeting-question-service"
    );

    await expect(
      answerQuestionAcrossMeetings({
        userId: "user-1",
        question: "Who owns the budget follow-up?",
      }),
    ).resolves.toEqual({
      answer: "I could not find relevant meeting context for that question.",
      status: "not_found",
      confidence: "low",
      citations: [],
    });
    expect(answerMeetingQuestion).not.toHaveBeenCalled();
    expect(embedQuery).toHaveBeenCalledWith("Who owns the budget follow-up?");
  });

  test("returns not_found without model generation when a meeting has no retrieved documents", async () => {
    searchMeetingDocuments.mockResolvedValue([]);
    const { answerQuestionAboutMeeting } = await import(
      "../src/server/services/meeting-question-service"
    );

    await expect(
      answerQuestionAboutMeeting({
        meetingId: "meeting-1",
        userId: "user-1",
        question: "When is launch?",
      }),
    ).resolves.toEqual({
      answer: "I could not find relevant meeting context for that question.",
      status: "not_found",
      confidence: "low",
      citations: [],
    });
    expect(answerMeetingQuestion).not.toHaveBeenCalled();
    expect(embedQuery).toHaveBeenCalledWith("When is launch?");
  });
});
