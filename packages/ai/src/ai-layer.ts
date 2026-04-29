import { google } from "@ai-sdk/google";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateObject, type LanguageModel } from "ai";
import { getAppEnv } from "@meeting-intelligence/config";
import {
  meetingAnswerSchema,
  meetingSummarySchema,
  type MeetingSummary,
} from "@meeting-intelligence/validation";
import type { z } from "zod";
import { embedTexts as embedTextsWithHuggingFace } from "./embeddings/huggingface";
import { embedTextsWithOpenAiCompatible } from "./embeddings/openai-compatible";
import { buildQuestionAnswerPrompt } from "./prompts/answer-question";
import { buildMeetingSummaryPrompt } from "./prompts/summarize-meeting";

type JsonGenerationInput = {
  system: string;
  prompt: string;
  schema: z.ZodType;
  jsonShape: string;
  temperature?: number;
};

export type JsonGenerationProvider = {
  generateJson(input: JsonGenerationInput): Promise<unknown>;
};

export type TextEmbeddingProvider = {
  dimension: number;
  embedTexts(texts: string[]): Promise<number[][]>;
};

export type MeetingQuestionContext = {
  id: string;
  kind: string;
  content: string;
};

export type AnswerQuestionInput = {
  question: string;
  context: MeetingQuestionContext[];
};

export type MeetingAiLayerOptions = {
  summary: JsonGenerationProvider;
  answer: JsonGenerationProvider;
  embeddings: TextEmbeddingProvider;
};

export type MeetingAiLayer = ReturnType<typeof createMeetingAiLayer>;

type OllamaChatResponse = {
  message?: {
    content?: string;
  };
  response?: string;
};

const SUMMARY_JSON_SHAPE =
  '{"executiveSummary":"...","keyDecisions":[{"decision":"formal decision only","owner":"person or group, or unspecified","sourceQuote":"...","confidence":"high|medium|low"}],"classifiedItems":[{"type":"instruction|recommendation|risk|question|follow_up","text":"...","owner":"...","suggestedBy":"...","committedBy":"...","sourceQuote":"...","confidence":"high|medium|low"}],"actionItems":[{"owner":"person if known, otherwise person / organization label","suggestedBy":"...","committedBy":"...","task":"...","deadline":"...","deadlineType":"explicit|inferred|unspecified","status":"open|done|blocked|unspecified","sourceQuote":"...","confidence":"high|medium|low"}]}';

const ANSWER_JSON_SHAPE =
  '{"status":"grounded|partial|not_found","answer":"...","citations":[{"id":"...","sourceRef":"...","quote":"..."}],"confidence":"high|medium|low"}';

function extractJsonObject(content: string) {
  const trimmed = content.trim();

  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return trimmed;
  }

  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    throw new Error("AI response did not contain a JSON object.");
  }

  return trimmed.slice(start, end + 1);
}

function createOllamaJsonProvider(params: {
  baseUrl: string;
  apiKey?: string;
  model: string;
}): JsonGenerationProvider {
  return {
    async generateJson(input) {
      const baseUrl = params.baseUrl.replace(/\/+$/, "");
      const headers: Record<string, string> = { "content-type": "application/json" };

      if (params.apiKey && baseUrl === "https://ollama.com") {
        headers.authorization = `Bearer ${params.apiKey}`;
      }

      const response = await fetch(`${baseUrl}/api/chat`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          model: params.model,
          messages: [
            {
              role: "system",
              content: [
                input.system,
                "Return only valid JSON with this exact shape:",
                input.jsonShape,
                "Do not wrap the JSON in markdown.",
              ].join(" "),
            },
            {
              role: "user",
              content: input.prompt,
            },
          ],
          stream: false,
          format: "json",
          options: {
            temperature: input.temperature ?? 0.2,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama generation failed with status ${response.status}.`);
      }

      const data = (await response.json()) as OllamaChatResponse;
      const content = data.message?.content ?? data.response ?? "";
      return JSON.parse(extractJsonObject(content));
    },
  };
}

function createAiSdkJsonProvider(model: LanguageModel): JsonGenerationProvider {
  return {
    async generateJson(input) {
      const result = await generateObject({
        model,
        schema: input.schema,
        system: [
          input.system,
          "Return only valid JSON matching the requested schema.",
          "Do not wrap the JSON in markdown.",
        ].join(" "),
        prompt: input.prompt,
        temperature: input.temperature ?? 0.2,
      });

      return result.object;
    },
  };
}

function resolveGenerationProvider(role: "summary" | "answer"): JsonGenerationProvider {
  const env = getAppEnv();
  const provider =
    role === "summary"
      ? (env.AI_SUMMARY_PROVIDER ?? "ollama")
      : (env.AI_ANSWER_PROVIDER ?? "ollama");
  const configuredModel = role === "summary" ? env.AI_SUMMARY_MODEL : env.AI_ANSWER_MODEL;

  if (provider === "ollama") {
    return createOllamaJsonProvider({
      baseUrl: env.OLLAMA_BASE_URL,
      apiKey: env.OLLAMA_API_KEY,
      model:
        configuredModel ??
        (role === "summary" ? env.OLLAMA_SUMMARY_MODEL : env.OLLAMA_ANSWER_MODEL),
    });
  }

  if (provider === "openrouter") {
    if (!env.OPENROUTER_API_KEY) {
      throw new Error("AI provider openrouter requires OPENROUTER_API_KEY.");
    }

    const openrouter = createOpenRouter({ apiKey: env.OPENROUTER_API_KEY });
    return createAiSdkJsonProvider(openrouter(configuredModel ?? env.OPENROUTER_MODEL));
  }

  if (!env.GEMINI_API_KEY) {
    throw new Error("AI provider gemini requires GEMINI_API_KEY.");
  }

  return createAiSdkJsonProvider(google(configuredModel ?? env.GEMINI_MODEL));
}

function resolveEmbeddingProvider(): TextEmbeddingProvider {
  const env = getAppEnv();

  if (env.AI_EMBEDDING_PROVIDER === "openai") {
    return {
      dimension: env.AI_EMBEDDING_DIMENSIONS,
      embedTexts: embedTextsWithOpenAiCompatible,
    };
  }

  return {
    dimension: env.AI_EMBEDDING_DIMENSIONS,
    embedTexts: embedTextsWithHuggingFace,
  };
}

function assertEmbeddingDimensions(embeddings: number[][], expectedDimensions: number) {
  for (const embedding of embeddings) {
    if (embedding.length !== expectedDimensions) {
      throw new Error(
        `Embedding provider returned ${embedding.length} dimensions, but ${expectedDimensions} dimensions are configured for retrieval storage.`,
      );
    }
  }
}

function optionalString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 ? value : undefined;
}

function normalizeMeetingAnswerPayload(result: unknown) {
  if (!result || typeof result !== "object") {
    return result;
  }

  const payload = result as Record<string, unknown>;
  const citations = Array.isArray(payload.citations)
    ? payload.citations
        .slice(0, 6)
        .map((citation) => {
          if (!citation || typeof citation !== "object") {
            return citation;
          }

          const citationPayload = citation as Record<string, unknown>;
          return {
            id:
              optionalString(citationPayload.id) ??
              optionalString(citationPayload.sourceDocumentId),
            sourceRef: optionalString(citationPayload.sourceRef),
            quote:
              optionalString(citationPayload.quote) ??
              optionalString(citationPayload.supportingQuote),
          };
        })
    : payload.citations;

  return {
    ...payload,
    status: optionalString(payload.status) ?? optionalString(payload.answerStatus),
    citations,
  };
}

export function createMeetingAiLayer(options: MeetingAiLayerOptions) {
  async function embedTexts(texts: string[]) {
    const embeddings = await options.embeddings.embedTexts(texts);
    assertEmbeddingDimensions(embeddings, options.embeddings.dimension);
    return embeddings;
  }

  return {
    async summarizeTranscript(transcript: string) {
      const prompt = buildMeetingSummaryPrompt(transcript);
      const result = await options.summary.generateJson({
        system: [
          prompt.system,
          "Avoid generic owners like Manhattan Community Board 3 when a named person can be inferred from surrounding context.",
          "Separate who suggested something from who committed to doing it.",
          "Classify guidance as recommendation or instruction rather than decision unless there is a formal decision.",
          "Preserve comprehensive coverage: include every distinct action item and important classified item from the transcript.",
        ].join(" "),
        prompt: prompt.prompt,
        schema: meetingSummarySchema,
        jsonShape: SUMMARY_JSON_SHAPE,
        temperature: 0.2,
      });

      return meetingSummarySchema.parse(result);
    },

    async mergeSummaries(summaries: MeetingSummary[]) {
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

      const result = await options.summary.generateJson({
        system: "You are an AI assistant that merges meeting summaries into one valid JSON object.",
        prompt: mergePrompt,
        schema: meetingSummarySchema,
        jsonShape: SUMMARY_JSON_SHAPE,
        temperature: 0.2,
      });

      return meetingSummarySchema.parse(result);
    },

    async answerQuestion(input: AnswerQuestionInput) {
      const prompt = buildQuestionAnswerPrompt(input);
      const result = await options.answer.generateJson({
        system: [
          prompt.system,
          "Use only citation id values from the retrieved context ids.",
          "When sourceRef includes a timestamp and speaker, preserve it in sourceRef.",
          "Separate suggested by from committed by or owner when the context supports that distinction.",
        ].join(" "),
        prompt: prompt.prompt,
        schema: meetingAnswerSchema,
        jsonShape: ANSWER_JSON_SHAPE,
        temperature: 0.2,
      });

      return meetingAnswerSchema.parse(normalizeMeetingAnswerPayload(result));
    },

    embedTexts,

    async embedText(text: string) {
      const [embedding] = await embedTexts([text]);

      if (!embedding) {
        throw new Error("Embedding provider response did not include an embedding.");
      }

      return embedding;
    },
  };
}

export function createDefaultMeetingAiLayer() {
  return createMeetingAiLayer({
    summary: resolveGenerationProvider("summary"),
    answer: resolveGenerationProvider("answer"),
    embeddings: resolveEmbeddingProvider(),
  });
}

let configuredMeetingAiLayer: MeetingAiLayer | null = null;

export function setMeetingAiLayer(layer: MeetingAiLayer | null) {
  configuredMeetingAiLayer = layer;
}

export function getMeetingAiLayer() {
  return configuredMeetingAiLayer ?? createDefaultMeetingAiLayer();
}
