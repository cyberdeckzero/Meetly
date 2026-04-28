import { PublicApiError } from "../../security/errors";

const MAX_CONTROL_CHARACTER_RATIO = 0.01;
const ALLOWED_CONTROL_CODES = new Set([9, 10, 13]);

export async function extractTextFromPlainText(buffer: Buffer) {
  assertTextBufferIsSafe(buffer);
  return normalizeTranscriptText(buffer.toString("utf8"));
}

export function normalizeTranscriptText(text: string) {
  return text
    .replace(/\u0000/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function assertTextBufferIsSafe(buffer: Buffer) {
  if (buffer.includes(0)) {
    throw new PublicApiError("Uploaded text file contains unsupported binary data.", 400);
  }

  const controlCharacters = [...buffer].filter(
    (byte) => byte < 32 && !ALLOWED_CONTROL_CODES.has(byte),
  ).length;
  const controlRatio = buffer.length === 0 ? 0 : controlCharacters / buffer.length;

  if (controlRatio > MAX_CONTROL_CHARACTER_RATIO) {
    throw new PublicApiError("Uploaded text file appears to be binary data.", 400);
  }
}
