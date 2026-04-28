import pdfParse from "pdf-parse";
import { PublicApiError } from "../../security/errors";
import { normalizeTranscriptText } from "./plain-text";

export async function extractTextFromPdf(buffer: Buffer) {
  assertPdfBufferIsSafe(buffer);
  const result = await pdfParse(buffer);
  return normalizeTranscriptText(result.text);
}

export function assertPdfBufferIsSafe(buffer: Buffer) {
  if (!buffer.subarray(0, 5).equals(Buffer.from("%PDF-"))) {
    throw new PublicApiError("Uploaded PDF file is invalid or unsupported.", 400);
  }
}
