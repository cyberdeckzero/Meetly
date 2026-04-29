import { HfInference } from "@huggingface/inference";
import { getAppEnv } from "@meeting-intelligence/config";

let hfClient: HfInference | null = null;

function getHfClient() {
  if (!hfClient) {
    hfClient = new HfInference(getAppEnv().HUGGINGFACE_API_KEY);
  }

  return hfClient;
}

export async function embedText(text: string): Promise<number[]> {
  const [embedding] = await embedTexts([text]);

  if (!embedding) {
    throw new Error("Hugging Face embedding response did not include an embedding.");
  }

  return embedding;
}

export async function embedTexts(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) {
    return [];
  }

  const env = getAppEnv();
  const inputs = texts.length === 1 ? texts[0]! : texts;
  const result = await getHfClient().featureExtraction({
    model: env.AI_EMBEDDING_MODEL ?? env.EMBEDDING_MODEL,
    inputs,
  });

  return toEmbeddingMatrix(result).map((vector) => normalizeEmbedding(vector));
}

function toEmbeddingVector(result: unknown): number[] {
  if (!Array.isArray(result)) {
    throw new Error("Hugging Face embedding response was not an array.");
  }

  if (result.every((value) => typeof value === "number")) {
    return result as number[];
  }

  if (
    result.length === 1 &&
    Array.isArray(result[0]) &&
    result[0].every((value) => typeof value === "number")
  ) {
    return result[0] as number[];
  }

  throw new Error("Hugging Face embedding response shape is unsupported.");
}

function toEmbeddingMatrix(result: unknown): number[][] {
  if (!Array.isArray(result)) {
    throw new Error("Hugging Face embedding response was not an array.");
  }

  if (result.every((value) => typeof value === "number")) {
    return [result as number[]];
  }

  if (
    result.every(
      (value) =>
        Array.isArray(value) && value.every((nestedValue) => typeof nestedValue === "number"),
    )
  ) {
    return result as number[][];
  }

  if (
    result.length === 1 &&
    Array.isArray(result[0]) &&
    result[0].every((value) => typeof value === "number")
  ) {
    return [result[0] as number[]];
  }

  return [toEmbeddingVector(result)];
}

export function normalizeEmbedding(vector: number[]) {
  const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));

  if (magnitude === 0) {
    return vector;
  }

  return vector.map((value) => value / magnitude);
}
