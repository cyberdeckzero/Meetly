import { QueueEvents, Worker } from "bullmq";
import {
  MEETING_PROCESSING_QUEUE_NAME,
  PROCESS_MEETING_JOB_NAME,
  type MeetingProcessingJobData,
} from "./meeting-processing-queue";
import { createRedisConnection } from "./redis";
import { processMeetingIntelligence } from "../services/meeting-intelligence";
import { getSafeLogError } from "../../security/errors";

export function startMeetingProcessingWorker() {
  const worker = new Worker<MeetingProcessingJobData>(
    MEETING_PROCESSING_QUEUE_NAME,
    async (job) => {
      if (job.name !== PROCESS_MEETING_JOB_NAME) {
        throw new Error(`Unknown meeting processing job: ${job.name}`);
      }

      await processMeetingIntelligence(job.data.meetingId);

      return {
        meetingId: job.data.meetingId,
      };
    },
    {
      connection: createRedisConnection(),
      concurrency: 1,
    },
  );
  const queueEvents = new QueueEvents(MEETING_PROCESSING_QUEUE_NAME, {
    connection: createRedisConnection(),
  });

  worker.on("completed", (job) => {
    console.log("Meeting processing job completed.", {
      jobId: job.id,
      meetingId: job.data.meetingId,
    });
  });
  worker.on("failed", (job, error) => {
    console.error("Meeting processing job failed.", {
      jobId: job?.id,
      meetingId: job?.data.meetingId,
      error: getSafeLogError(error),
    });
  });

  return {
    worker,
    queueEvents,
    async close() {
      await Promise.all([worker.close(), queueEvents.close()]);
    },
  };
}
