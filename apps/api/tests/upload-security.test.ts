import { describe, expect, test } from "vitest";
import { extractTranscriptFromUpload } from "../src/server/parsers";
import { extractTextFromPlainText } from "../src/server/parsers/plain-text";

describe("upload security validation", () => {
  test("rejects PDF uploads whose bytes are not a PDF", async () => {
    await expect(
      extractTranscriptFromUpload(
        new File(["not a pdf"], "transcript.pdf", { type: "application/pdf" }),
      ),
    ).rejects.toThrow("Uploaded PDF file is invalid or unsupported.");
  });

  test("rejects mismatched extension and content type", async () => {
    await expect(
      extractTranscriptFromUpload(
        new File(["plain text"], "transcript.pdf", { type: "text/plain" }),
      ),
    ).rejects.toThrow("File extension does not match the uploaded content type.");
  });

  test("rejects binary content uploaded as text", async () => {
    await expect(extractTextFromPlainText(Buffer.from([0, 1, 2, 3]))).rejects.toThrow(
      "Uploaded text file contains unsupported binary data.",
    );
  });
});
