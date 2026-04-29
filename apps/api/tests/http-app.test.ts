import { beforeEach, describe, expect, test, vi } from "vitest";

const listMeetings = vi.fn();
const findMeetingById = vi.fn();
const createMeetingFromUpload = vi.fn();
const enqueueMeetingProcessing = vi.fn();
const answerQuestionAcrossMeetings = vi.fn();
const answerQuestionAboutMeeting = vi.fn();
const regenerateMeetingIntelligence = vi.fn();
const getSessionFromHeaders = vi.fn();
const authHandler = vi.fn();

vi.mock("@meeting-intelligence/db", () => ({
  findMeetingById,
  listMeetings,
}));

vi.mock("../src/server/services/meeting-intelligence", () => ({
  createMeetingFromUpload,
  regenerateMeetingIntelligence,
}));

vi.mock("../src/server/queue/meeting-processing-queue", () => ({
  enqueueMeetingProcessing,
}));

vi.mock("../src/server/services/meeting-question-service", () => ({
  answerQuestionAcrossMeetings,
  answerQuestionAboutMeeting,
}));

vi.mock("@meeting-intelligence/auth", () => ({
  getSessionFromHeaders,
  auth: {
    handler: authHandler,
  },
}));

describe("standalone API app", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    getSessionFromHeaders.mockResolvedValue({
      user: { id: "user-1", email: "user@example.com", name: "User" },
      session: { id: "session-1" },
    });
    authHandler.mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
  });

  test("responds to health checks", async () => {
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(new Request("http://localhost:3001/health"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ status: "ok" });
    expect(getSessionFromHeaders).not.toHaveBeenCalled();
  });

  test("delegates Better Auth API routes before app auth checks", async () => {
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(new Request("http://localhost:3001/api/auth/ok"));

    expect(response.status).toBe(200);
    expect(authHandler).toHaveBeenCalledTimes(1);
    expect(getSessionFromHeaders).not.toHaveBeenCalled();
  });

  test("rejects app routes without a session", async () => {
    getSessionFromHeaders.mockResolvedValue(null);
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(new Request("http://localhost:3001/meetings"));

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ error: "Unauthorized." });
    expect(listMeetings).not.toHaveBeenCalled();
  });

  test("lists meetings from the standalone app", async () => {
    listMeetings.mockResolvedValue([{ id: "meeting-1", title: "Weekly planning" }]);
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(new Request("http://localhost:3001/meetings"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      meetings: [{ id: "meeting-1", title: "Weekly planning" }],
    });
    expect(listMeetings).toHaveBeenCalledWith("user-1");
  });

  test("loads one meeting from the standalone app", async () => {
    const meetingId = "11111111-1111-4111-8111-111111111111";
    findMeetingById.mockResolvedValue({ id: meetingId, title: "Weekly planning" });
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(
      new Request(`http://localhost:3001/meetings/${meetingId}`),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      meeting: { id: meetingId, title: "Weekly planning" },
    });
  });

  test("creates a meeting upload through the standalone app", async () => {
    createMeetingFromUpload.mockResolvedValue({
      id: "meeting-2",
      title: "Quarterly review",
      status: "processing",
    });
    const body = new FormData();
    body.set("file", new File(["agenda"], "review.txt", { type: "text/plain" }));
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(
      new Request("http://localhost:3001/meetings", {
        method: "POST",
        body,
      }),
    );

    expect(response.status).toBe(202);
    await expect(response.json()).resolves.toEqual({
      meeting: { id: "meeting-2", title: "Quarterly review", status: "processing" },
    });
    expect(createMeetingFromUpload).toHaveBeenCalledWith({
      file: expect.any(File),
      userId: "user-1",
    });
    expect(enqueueMeetingProcessing).toHaveBeenCalledWith("meeting-2");
  });

  test("returns a sanitized error for unexpected upload failures", async () => {
    createMeetingFromUpload.mockRejectedValue(
      new Error("provider failed with token=sk-secret-value"),
    );
    const body = new FormData();
    body.set("file", new File(["agenda"], "review.txt", { type: "text/plain" }));
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(
      new Request("http://localhost:3001/meetings", {
        method: "POST",
        body,
      }),
    );

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      error: "Unable to process meeting transcript.",
    });
  });

  test("answers global meeting search questions", async () => {
    answerQuestionAcrossMeetings.mockResolvedValue({
      status: "grounded",
      answer: "Sarah owns the budget follow-up.",
      citations: [],
      confidence: "high",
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
        status: "grounded",
        answer: "Sarah owns the budget follow-up.",
        citations: [],
        confidence: "high",
      },
    });
    expect(answerQuestionAcrossMeetings).toHaveBeenCalledWith({
      userId: "user-1",
      question: "Who owns the budget follow-up?",
    });
  });

  test("answers questions for a specific meeting", async () => {
    const meetingId = "11111111-1111-4111-8111-111111111111";
    answerQuestionAboutMeeting.mockResolvedValue({
      status: "grounded",
      answer: "The launch moved to May 15.",
      citations: [],
      confidence: "high",
    });
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(
      new Request(`http://localhost:3001/meetings/${meetingId}/questions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: "When is launch?" }),
      }),
    );

    expect(response.status).toBe(200);
    expect(answerQuestionAboutMeeting).toHaveBeenCalledWith({
      meetingId,
      userId: "user-1",
      question: "When is launch?",
    });
  });

  test("regenerates meeting intelligence", async () => {
    const meetingId = "11111111-1111-4111-8111-111111111111";
    regenerateMeetingIntelligence.mockResolvedValue({ id: meetingId, status: "ready" });
    const { handleApiRequest } = await import("../src/app");

    const response = await handleApiRequest(
      new Request(`http://localhost:3001/meetings/${meetingId}/summary`, {
        method: "POST",
      }),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      meeting: { id: meetingId, status: "ready" },
    });
  });
});
