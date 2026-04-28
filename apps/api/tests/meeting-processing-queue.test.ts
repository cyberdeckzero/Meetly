import { beforeEach, expect, test, vi } from "vitest";

const addMock = vi.fn();

vi.mock("bullmq", () => ({
  Queue: vi.fn().mockImplementation(() => ({
    add: addMock,
  })),
}));

vi.mock("../src/server/queue/redis", () => ({
  createRedisConnection: vi.fn(() => ({})),
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.resetModules();
  addMock.mockResolvedValue({ id: "meeting-test-id" });
});

test("enqueueMeetingProcessing uses a BullMQ-safe custom job id", async () => {
  const { enqueueMeetingProcessing } = await import(
    "../src/server/queue/meeting-processing-queue"
  );

  await enqueueMeetingProcessing("86abf614-d931-4b02-81bb-9266b60bf12d");

  expect(addMock).toHaveBeenCalledWith(
    "process-meeting",
    { meetingId: "86abf614-d931-4b02-81bb-9266b60bf12d" },
    {
      jobId: "meeting-86abf614-d931-4b02-81bb-9266b60bf12d",
    },
  );
});
