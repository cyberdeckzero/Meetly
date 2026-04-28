import {
  SUPPORTED_MEETING_FILE_TYPES,
  validateMeetingUpload,
} from "@meeting-intelligence/validation";
import { extractTextFromPdf } from "./pdf";
import { extractTextFromPlainText } from "./plain-text";

export async function extractTranscriptFromUpload(file: File) {
  const validationResult = validateMeetingUpload({
    name: file.name,
    size: file.size,
    type: file.type as (typeof SUPPORTED_MEETING_FILE_TYPES)[number],
  });

  if (!validationResult.success) {
    throw new Error(validationResult.error.issues[0]?.message ?? "Invalid upload.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  if (file.type === "application/pdf") {
    return extractTextFromPdf(buffer);
  }

  return extractTextFromPlainText(buffer);
}
