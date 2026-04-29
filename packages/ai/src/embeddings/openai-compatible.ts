import { getAppEnv } from "@meeting-intelligence/config";
import { normalizeEmbedding } from "./huggingface";

type OpenAiEmbeddingResponse = {
  data?: Array<{
    embedding?: unknown;
  }>;
};

function getOpenAiEmbeddingConfig() {
  const env = getAppEnv();

  if (!env.OPENAI_API_KEY) {
    throw new Error("AI embedding provider openai requires OPENAI_API_KEY.");
  }

  return {
    apiKey: env.OPENAI_API_KEY,
    baseUrl: (env.OPENAI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, ""),
    model: env.AI_EMBEDDING_MODEL ?? env.OPENAI_EMBEDDING_MODEL,
  };
}

function parseEmbeddingMatrix(payload: OpenAiEmbeddingResponse) {
  const embeddings = payload.data?.map((entry) => entry.embedding) ?? [];

  if (
    embeddings.length === 0 ||
    !embeddings.every(
      (embedding): embedding is number[] =>
        Array.isArray(embedding) && embedding.every((value) => typeof value === "number"),
    )
  ) {
    throw new Error("OpenAI embedding response shape is unsupported.");
  }

  return embeddings.map((embedding) => normalizeEmbedding(embedding));
}

export async function embedTextsWithOpenAiCompatible(texts: string[]) {
  if (texts.length === 0) {
    return [];
  }

  const config = getOpenAiEmbeddingConfig();
  const response = await fetch(`${config.baseUrl}/embeddings`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${config.apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: config.model,
      input: texts,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI embedding request failed with status ${response.status}.`);
  }

  return parseEmbeddingMatrix((await response.json()) as OpenAiEmbeddingResponse);
}
