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
  const env = getAppEnv();
  const result = await getHfClient().featureExtraction({
    model: env.EMBEDDING_MODEL,
    inputs: text,
  });

  return normalizeEmbedding(toEmbeddingVector(result));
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

export function normalizeEmbedding(vector: number[]) {
  const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));

  if (magnitude === 0) {
    return vector;
  }

  return vector.map((value) => value / magnitude);
}
