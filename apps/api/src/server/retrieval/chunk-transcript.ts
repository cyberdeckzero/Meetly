type TranscriptChunk = {
  chunkIndex: number;
  sourceRef: string;
  content: string;
};

const CHUNK_SIZE = 1200;
const CHUNK_OVERLAP = 220;

export function chunkTranscript(transcript: string): TranscriptChunk[] {
  const sanitized = transcript.replace(/\s+/g, " ").trim();

  if (!sanitized) {
    return [];
  }

  const chunks: TranscriptChunk[] = [];
  let start = 0;
  let chunkIndex = 0;

  while (start < sanitized.length) {
    const end = Math.min(start + CHUNK_SIZE, sanitized.length);
    const content = sanitized.slice(start, end).trim();

    chunks.push({
      chunkIndex,
      sourceRef: `transcript:${chunkIndex + 1}`,
      content,
    });

    if (end === sanitized.length) {
      break;
    }

    start = Math.max(end - CHUNK_OVERLAP, 0);
    chunkIndex += 1;
  }

  return chunks;
}
