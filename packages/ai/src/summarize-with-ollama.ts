import { getAppEnv } from "@meeting-intelligence/config";
import { meetingSummarySchema, type MeetingSummary } from "@meeting-intelligence/validation";
import { buildMeetingSummaryPrompt } from "./prompts/summarize-meeting";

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
    throw new Error("Ollama summary response did not contain a JSON object.");
  }

  return trimmed.slice(start, end + 1);
}

async function callOllamaForSummary(system: string, prompt: string): Promise<MeetingSummary> {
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
      model: env.OLLAMA_SUMMARY_MODEL,
      messages: [
        {
          role: "system",
          content: [
            system,
            "Return only valid JSON with this exact shape:",
            '{"executiveSummary":"...","keyDecisions":[{"decision":"formal decision only","owner":"person or group, or unspecified","sourceQuote":"...","confidence":"high|medium|low"}],"classifiedItems":[{"type":"instruction|recommendation|risk|question|follow_up","text":"...","owner":"...","suggestedBy":"...","committedBy":"...","sourceQuote":"...","confidence":"high|medium|low"}],"actionItems":[{"owner":"person if known, otherwise person / organization label","suggestedBy":"...","committedBy":"...","task":"...","deadline":"...","deadlineType":"explicit|inferred|unspecified","status":"open|done|blocked|unspecified","sourceQuote":"...","confidence":"high|medium|low"}]}',
            "Avoid generic owners like Manhattan Community Board 3 when a named person can be inferred from surrounding context.",
            "Separate who suggested something from who committed to doing it.",
            "Classify guidance as recommendation or instruction rather than decision unless there is a formal decision.",
            "Preserve comprehensive coverage: include every distinct action item and important classified item from the transcript.",
            "Do not wrap the JSON in markdown.",
          ].join(" "),
        },
        {
          role: "user",
          content: prompt,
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
    throw new Error(`Ollama summary failed with status ${response.status}.`);
  }

  const data = (await response.json()) as OllamaChatResponse;
  const content = data.message?.content ?? data.response ?? "";
  const parsed = JSON.parse(extractJsonObject(content));

  return meetingSummarySchema.parse(parsed);
}

export async function summarizeTranscriptWithOllama(transcript: string) {
  const prompt = buildMeetingSummaryPrompt(transcript);

  return callOllamaForSummary(prompt.system, prompt.prompt);
}

export async function mergeSummariesWithOllama(summaries: MeetingSummary[]) {
  const mergePrompt = `You are merging multiple meeting summaries from different parts of the same meeting into one comprehensive summary.

Preserve recall over brevity. Keep all unique action items, recommendations, instructions, and formal decisions from every part unless they are true duplicates. Do not drop late-meeting follow-ups, owners, deadlines, suggestedBy, committedBy, or sourceQuote fields.

Summaries to merge:
${summaries
  .map(
    (summary, index) => `
Part ${index + 1}:
Executive Summary: ${summary.executiveSummary}
Key Decisions: ${JSON.stringify(summary.keyDecisions)}
Classified Items: ${JSON.stringify(summary.classifiedItems)}
Action Items: ${JSON.stringify(summary.actionItems)}
`,
  )
  .join("\n")}

Create a single unified summary that combines all information without duplication.`;

  return callOllamaForSummary(
    "You are an AI assistant that merges meeting summaries into one valid JSON object.",
    mergePrompt,
  );
}
