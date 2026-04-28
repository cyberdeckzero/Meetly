import { validateMeetingUpload } from "@meeting-intelligence/validation/meeting-upload";

test("rejects unsupported file types", () => {
  const result = validateMeetingUpload({
    name: "notes.docx",
    size: 1200,
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });

  expect(result.success).toBe(false);
});

test("rejects files over the 10 MB upload cap", () => {
  const result = validateMeetingUpload({
    name: "meeting.txt",
    size: 10 * 1024 * 1024 + 1,
    type: "text/plain",
  });

  expect(result.success).toBe(false);
});
