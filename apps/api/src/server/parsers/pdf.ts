import pdfParse from "pdf-parse";
import { normalizeTranscriptText } from "./plain-text";

export async function extractTextFromPdf(buffer: Buffer) {
  const result = await pdfParse(buffer);
  return normalizeTranscriptText(result.text);
}
