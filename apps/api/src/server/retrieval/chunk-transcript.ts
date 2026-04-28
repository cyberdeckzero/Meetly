type TranscriptChunk = {
  chunkIndex: number;
  sourceRef: string;
  speaker?: string;
  timestamp?: string;
  content: string;
};

const CHUNK_SIZE = 1200;
const CHUNK_OVERLAP = 220;
const WEBVTT_CHUNK_SIZE = 1800;
const TIMESTAMP_PATTERN =
  /(?<start>\d{2}:\d{2}:\d{2}\.\d{3})\s+-->\s+(?<end>\d{2}:\d{2}:\d{2}\.\d{3})/;

type WebVttCue = {
  start: string;
  end: string;
  speaker?: string;
  content: string;
};

function parseSpeaker(text: string) {
  const match = text.match(/^([^:\n]{2,80}):\s+(.+)$/s);

  if (!match) {
    return {
      speaker: undefined,
      spokenText: text,
    };
  }

  return {
    speaker: match[1]?.trim(),
    spokenText: match[2]?.trim() ?? text,
  };
}

function parseWebVttCues(transcript: string): WebVttCue[] {
  const compactTranscript = transcript
    .replace(/\r/g, "")
    .replace(/\b(\d+)\s+(?=\d{2}:\d{2}:\d{2}\.\d{3}\s+-->)/g, "\n$1\n")
    .replace(/(?<!^)(?=\d{2}:\d{2}:\d{2}\.\d{3}\s+-->)/gm, "\n");
  const cuePattern =
    /(?<start>\d{2}:\d{2}:\d{2}\.\d{3})\s+-->\s+(?<end>\d{2}:\d{2}:\d{2}\.\d{3})\s+(?<text>.*?)(?=\n\d+\s*\n?\d{2}:\d{2}:\d{2}\.\d{3}\s+-->|\n\d{2}:\d{2}:\d{2}\.\d{3}\s+-->|$)/gs;
  const cues: WebVttCue[] = [];
  let match: RegExpExecArray | null;

  while ((match = cuePattern.exec(compactTranscript)) !== null) {
    const start = match.groups?.start;
    const end = match.groups?.end;
    const text = match.groups?.text?.replace(/\s+/g, " ").trim();

    if (!start || !end || !text) {
      continue;
    }

    const normalizedText = text.replace(/^\d+\s+/, "").trim();
    const { speaker, spokenText } = parseSpeaker(normalizedText);

    cues.push({
      start,
      end,
      speaker,
      content: `[${start} --> ${end}] ${speaker ? `${speaker}: ` : ""}${spokenText}`,
    });
  }

  return cues;
}

function buildWebVttChunk(cues: WebVttCue[], chunkIndex: number): TranscriptChunk {
  const firstCue = cues[0];
  const lastCue = cues.at(-1);
  const speakers = Array.from(
    new Set(cues.map((cue) => cue.speaker).filter((speaker): speaker is string => Boolean(speaker))),
  ).slice(0, 4);
  const speaker = speakers.join(", ") || undefined;
  const timestamp =
    firstCue && lastCue ? `${firstCue.start} --> ${lastCue.end}` : undefined;
  const metadata = [timestamp, speaker?.slice(0, 68)].filter(Boolean).join(" | ");

  return {
    chunkIndex,
    sourceRef: `transcript:${chunkIndex + 1}${metadata ? ` | ${metadata}` : ""}`,
    speaker,
    timestamp,
    content: cues.map((cue) => cue.content).join(" "),
  };
}

function chunkWebVttTranscript(transcript: string): TranscriptChunk[] {
  const cues = parseWebVttCues(transcript);
  const chunks: TranscriptChunk[] = [];
  let currentCues: WebVttCue[] = [];
  let currentLength = 0;

  for (const cue of cues) {
    const nextLength = currentLength + cue.content.length + 1;

    if (currentCues.length > 0 && nextLength > WEBVTT_CHUNK_SIZE) {
      chunks.push(buildWebVttChunk(currentCues, chunks.length));
      currentCues = [];
      currentLength = 0;
    }

    currentCues.push(cue);
    currentLength += cue.content.length + 1;
  }

  if (currentCues.length > 0) {
    chunks.push(buildWebVttChunk(currentCues, chunks.length));
  }

  return chunks;
}

export function chunkTranscript(transcript: string): TranscriptChunk[] {
  if (/WEBVTT/i.test(transcript) && TIMESTAMP_PATTERN.test(transcript)) {
    const webVttChunks = chunkWebVttTranscript(transcript);

    if (webVttChunks.length > 0) {
      return webVttChunks;
    }
  }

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
