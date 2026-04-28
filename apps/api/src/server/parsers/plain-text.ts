export async function extractTextFromPlainText(buffer: Buffer) {
  return normalizeTranscriptText(buffer.toString("utf8"));
}

export function normalizeTranscriptText(text: string) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
