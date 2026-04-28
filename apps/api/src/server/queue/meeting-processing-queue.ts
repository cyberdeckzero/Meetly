import { Queue, type JobsOptions } from "bullmq";
import { createRedisConnection } from "./redis";

export const MEETING_PROCESSING_QUEUE_NAME = "meeting-processing";
export const PROCESS_MEETING_JOB_NAME = "process-meeting";

export type MeetingProcessingJobData = {
  meetingId: string;
};

let meetingProcessingQueue: Queue<MeetingProcessingJobData> | null = null;

const defaultJobOptions: JobsOptions = {
  attempts: 3,
  backoff: {
    type: "exponential",
    delay: 5_000,
  },
  removeOnComplete: {
    age: 24 * 60 * 60,
    count: 1_000,
  },
  removeOnFail: {
    age: 7 * 24 * 60 * 60,
    count: 1_000,
  },
};

export function getMeetingProcessingQueue() {
  meetingProcessingQueue ??= new Queue<MeetingProcessingJobData>(
    MEETING_PROCESSING_QUEUE_NAME,
    {
      connection: createRedisConnection(),
      defaultJobOptions,
    },
  );

  return meetingProcessingQueue;
}

export async function enqueueMeetingProcessing(meetingId: string) {
  return getMeetingProcessingQueue().add(
    PROCESS_MEETING_JOB_NAME,
    { meetingId },
    {
      jobId: `meeting-${meetingId}`,
    },
  );
}
