import { meetingSummarySchema, type MeetingSummary } from "@meeting-intelligence/validation";
import { getMeetingAiLayer } from "./ai-layer";

type SummarizeMeetingInput = {
  transcript: string;
};

const SUMMARY_CHUNK_CONCURRENCY = 2;
const MAX_KEY_DECISIONS = 20;
const MAX_CLASSIFIED_ITEMS = 80;
const MAX_ACTION_ITEMS = 40;

// Split transcript into chunks to handle context limits
function splitTranscriptIntoChunks(transcript: string, maxChunkSize = 12_000): string[] {
  const chunks: string[] = [];
  let currentChunk = "";

  const sentences = transcript.split(/(?<=[.!?])\s+/);

  for (const sentence of sentences) {
    if ((currentChunk + sentence).length > maxChunkSize && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      currentChunk = sentence;
    } else {
      currentChunk += (currentChunk ? " " : "") + sentence;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

async function mapWithConcurrency<T, R>(
  values: T[],
  concurrency: number,
  mapper: (value: T) => Promise<R>,
) {
  const results: R[] = new Array(values.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < values.length) {
      const currentIndex = nextIndex;
      nextIndex += 1;
      const value = values[currentIndex];

      if (value !== undefined) {
        results[currentIndex] = await mapper(value);
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, values.length) }, () => worker()),
  );

  return results;
}

function uniqueBy<T>(values: T[], getKey: (value: T) => string, limit: number) {
  const seen = new Set<string>();
  const uniqueValues: T[] = [];

  for (const value of values) {
    const key = getKey(value).trim().toLowerCase();

    if (!key || seen.has(key)) {
      continue;
    }

    seen.add(key);
    uniqueValues.push(value);

    if (uniqueValues.length >= limit) {
      break;
    }
  }

  return uniqueValues;
}

function combineChunkSummaries(summaries: MeetingSummary[]): MeetingSummary {
  const executiveSummary = summaries
    .map((summary, index) => `Part ${index + 1}: ${summary.executiveSummary.trim()}`)
    .filter((summary) => summary.length > 0)
    .join(" ");

  return {
    executiveSummary,
    keyDecisions: uniqueBy(
      summaries.flatMap((summary) => summary.keyDecisions),
      (decision) => `${decision.decision}:${decision.owner}:${decision.sourceQuote}`,
      MAX_KEY_DECISIONS,
    ),
    classifiedItems: uniqueBy(
      summaries.flatMap((summary) => summary.classifiedItems),
      (item) => `${item.type}:${item.text}:${item.sourceQuote}`,
      MAX_CLASSIFIED_ITEMS,
    ),
    actionItems: uniqueBy(
      summaries.flatMap((summary) => summary.actionItems),
      (item) => `${item.owner}:${item.task}:${item.deadline}:${item.sourceQuote}`,
      MAX_ACTION_ITEMS,
    ),
  };
}

// Merge multiple chunk summaries into one
async function mergeSummaries(summaries: MeetingSummary[]): Promise<MeetingSummary> {
  const [firstSummary] = summaries;

  if (!firstSummary) {
    throw new Error("No chunk summaries were produced.");
  }

  if (summaries.length === 1) return firstSummary;

  try {
    return await getMeetingAiLayer().mergeSummaries(summaries);
  } catch (mergeError) {
    console.warn(
      "Summary merge failed; preserving all chunk summaries with deterministic fallback.",
      mergeError,
    );
    return combineChunkSummaries(summaries);
  }
}

export async function summarizeMeeting(input: SummarizeMeetingInput) {
  const ai = getMeetingAiLayer();
  const transcript = input.transcript;
  const chunks = splitTranscriptIntoChunks(transcript);

  if (chunks.length > 1) {
    const chunkSummaries = await mapWithConcurrency(
      chunks,
      SUMMARY_CHUNK_CONCURRENCY,
      ai.summarizeTranscript,
    );

    return meetingSummarySchema.parse(await mergeSummaries(chunkSummaries));
  }

  try {
    return await ai.summarizeTranscript(transcript);
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    if (
      !errorMsg.includes("context length") &&
      !errorMsg.includes("token") &&
      !errorMsg.includes("exceeded") &&
      !errorMsg.includes("maximum context")
    ) {
      throw error;
    }
  }

  const chunkSummaries = await mapWithConcurrency(
    chunks,
    SUMMARY_CHUNK_CONCURRENCY,
    ai.summarizeTranscript,
  );

  return meetingSummarySchema.parse(await mergeSummaries(chunkSummaries));
}
