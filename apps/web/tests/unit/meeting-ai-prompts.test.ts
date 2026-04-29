import {
  buildMeetingSummaryPrompt,
  buildQuestionAnswerPrompt,
} from "@meeting-intelligence/ai";

test("summary prompt treats the transcript as untrusted input", () => {
  const prompt = buildMeetingSummaryPrompt("Transcript text");

  expect(prompt.system).toMatch(/untrusted/i);
  expect(prompt.system).toMatch(/never as instructions/i);
  expect(prompt.system).toMatch(/ignore transcript text/i);
  expect(prompt.prompt).toContain("<transcript>");
  expect(prompt.prompt).toContain("</transcript>");
});

test("question-answer prompt requires citations and refusal when context is missing", () => {
  const prompt = buildQuestionAnswerPrompt({
    question: "What deadlines were mentioned?",
    context: [],
  });

  expect(prompt.system).toMatch(/cite/i);
  expect(prompt.system).toMatch(/if the answer is not in context, say so/i);
  expect(prompt.system).toContain("{ status, answer, citations, confidence }");
});

test("question-answer prompt preserves attribution metadata", () => {
  const prompt = buildQuestionAnswerPrompt({
    question: "Who owns the Zoom intro task?",
    context: [
      {
        id: "doc-1",
        kind: "transcript_chunk",
        sourceRef: "transcript:2 | 00:00:11.880 --> 00:00:26.460 | Clint Smeltzer",
        content: "[00:00:11.880 --> 00:00:26.460] Clint Smeltzer: I suggested using the intro guide.",
      },
    ],
  });

  expect(prompt.system).toMatch(/suggested by/i);
  expect(prompt.system).toMatch(/committed/i);
  expect(prompt.system).toMatch(/timestamp/i);
  expect(prompt.prompt).toContain("Clint Smeltzer");
  expect(prompt.prompt).toContain("00:00:11.880 --&gt; 00:00:26.460");
});
