import {
  SUPPORTED_MEETING_FILE_TYPES,
  validateMeetingUpload,
} from "@meeting-intelligence/validation";
import { PublicApiError } from "../../security/errors";
import { extractTextFromPdf } from "./pdf";
import { extractTextFromPlainText } from "./plain-text";

function getFileExtension(fileName: string) {
  return fileName.toLowerCase().split(".").pop() ?? "";
}

export async function extractTranscriptFromUpload(file: File) {
  const validationResult = validateMeetingUpload({
    name: file.name,
    size: file.size,
    type: file.type as (typeof SUPPORTED_MEETING_FILE_TYPES)[number],
  });

  if (!validationResult.success) {
    throw new PublicApiError(
      validationResult.error.issues[0]?.message ?? "Invalid upload.",
      400,
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const extension = getFileExtension(file.name);

  if (file.type === "application/pdf" && extension === "pdf") {
    return extractTextFromPdf(buffer);
  }

  if (file.type === "text/plain" && extension === "txt") {
    return extractTextFromPlainText(buffer);
  }

  throw new PublicApiError("File extension does not match the uploaded content type.", 400);
}
