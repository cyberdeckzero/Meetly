import { beforeEach, describe, expect, test, vi } from "vitest";

const listMeetings = vi.fn();
const processMeetingUpload = vi.fn();
const answerQuestionAcrossMeetings = vi.fn();
const answerQuestionAboutMeeting = vi.fn();
const regenerateMeetingIntelligence = vi.fn();

vi.mock("@meeting-intelligence/db", () => ({
  listMeetings,
}));

vi.mock("../src/server/services/meeting-intelligence", () => ({
  processMeetingUpload,
  regenerateMeetingIntelligence,
}));

vi.mock("../src/server/services/meeting-question-service", () => ({
  answerQuestionAcrossMeetings,
  answerQuestionAboutMeeting,
}));

describe("standalone API app", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  test("responds to health checks", async () => {
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(new Request("http://localhost:3001/health"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ status: "ok" });
  });

  test("lists meetings from the standalone app", async () => {
    listMeetings.mockResolvedValue([{ id: "meeting-1", title: "Weekly planning" }]);
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(new Request("http://localhost:3001/meetings"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      meetings: [{ id: "meeting-1", title: "Weekly planning" }],
    });
  });

  test("creates a meeting upload through the standalone app", async () => {
    processMeetingUpload.mockResolvedValue({ id: "meeting-2", title: "Quarterly review" });
    const body = new FormData();
    body.set("file", new File(["agenda"], "review.txt", { type: "text/plain" }));
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(
      new Request("http://localhost:3001/meetings", {
        method: "POST",
        body,
      }),
    );

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      meeting: { id: "meeting-2", title: "Quarterly review" },
    });
    expect(processMeetingUpload).toHaveBeenCalledTimes(1);
  });

  test("answers global meeting search questions", async () => {
    answerQuestionAcrossMeetings.mockResolvedValue({
      answer: "Sarah owns the budget follow-up.",
      answerStatus: "grounded",
      citations: [],
    });
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(
      new Request("http://localhost:3001/search", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: "Who owns the budget follow-up?" }),
      }),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      answer: {
        answer: "Sarah owns the budget follow-up.",
        answerStatus: "grounded",
        citations: [],
      },
    });
    expect(answerQuestionAcrossMeetings).toHaveBeenCalledWith({
      question: "Who owns the budget follow-up?",
    });
  });

  test("answers questions for a specific meeting", async () => {
    answerQuestionAboutMeeting.mockResolvedValue({
      answer: "The launch moved to May 15.",
      answerStatus: "grounded",
      citations: [],
    });
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(
      new Request("http://localhost:3001/meetings/meeting-1/questions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: "When is launch?" }),
      }),
    );

    expect(response.status).toBe(200);
    expect(answerQuestionAboutMeeting).toHaveBeenCalledWith({
      meetingId: "meeting-1",
      question: "When is launch?",
    });
  });

  test("regenerates meeting intelligence", async () => {
    regenerateMeetingIntelligence.mockResolvedValue({ id: "meeting-1", status: "ready" });
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(
      new Request("http://localhost:3001/meetings/meeting-1/summary", {
        method: "POST",
      }),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      meeting: { id: "meeting-1", status: "ready" },
    });
  });
});
