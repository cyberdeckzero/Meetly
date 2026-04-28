import { meetingAnswerSchema } from "@meeting-intelligence/validation";
import { getAppEnv } from "@meeting-intelligence/config";
import { buildQuestionAnswerPrompt } from "./prompts/answer-question";

type MeetingQuestionContext = {
  id: string;
  kind: string;
  content: string;
};

type AnswerMeetingQuestionInput = {
  question: string;
  context: MeetingQuestionContext[];
};

type OllamaChatResponse = {
  message?: {
    content?: string;
  };
  response?: string;
};

function extractJsonObject(content: string) {
  const trimmed = content.trim();

  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return trimmed;
  }

  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Ollama answer response did not contain a JSON object.");
  }

  return trimmed.slice(start, end + 1);
}

export async function answerMeetingQuestion(input: AnswerMeetingQuestionInput) {
  const prompt = buildQuestionAnswerPrompt(input);
  const env = getAppEnv();
  const baseUrl = env.OLLAMA_BASE_URL.replace(/\/+$/, "");
  const headers: Record<string, string> = { "content-type": "application/json" };

  if (env.OLLAMA_API_KEY && baseUrl === "https://ollama.com") {
    headers.authorization = `Bearer ${env.OLLAMA_API_KEY}`;
  }

  const response = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: env.OLLAMA_ANSWER_MODEL,
      messages: [
        {
          role: "system",
          content: [
            prompt.system,
            "Return only valid JSON with this exact shape:",
            '{"answer":"...","answerStatus":"grounded|not_found","citations":[{"sourceDocumentId":"...","sourceRef":"...","speaker":"...","timestamp":"...","supportingQuote":"..."}]}',
            "Use only sourceDocumentId values from the retrieved context ids.",
            "When sourceRef includes a timestamp and speaker, copy them into sourceRef, speaker, and timestamp.",
            "Separate suggested by from committed by or owner when the context supports that distinction.",
            "Do not wrap the JSON in markdown.",
          ].join(" "),
        },
        {
          role: "user",
          content: prompt.prompt,
        },
      ],
      stream: false,
      format: "json",
      options: {
        temperature: 0.2,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama answer failed with status ${response.status}.`);
  }

  const data = (await response.json()) as OllamaChatResponse;
  const content = data.message?.content ?? data.response ?? "";
  const parsed = JSON.parse(extractJsonObject(content));

  return meetingAnswerSchema.parse(parsed);
}
