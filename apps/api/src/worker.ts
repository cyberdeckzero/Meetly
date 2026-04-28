import { startMeetingProcessingWorker } from "./server/queue/meeting-processing-worker";

const worker = startMeetingProcessingWorker();

console.log("Meeting Intelligence worker listening for jobs.");

async function shutdown() {
  await worker.close();
  process.exit(0);
}

process.on("SIGINT", () => {
  void shutdown();
});
process.on("SIGTERM", () => {
  void shutdown();
});
