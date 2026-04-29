import { getMeetingAiLayer } from "./ai-layer";

const EMBEDDING_BATCH_SIZE = 16;

export async function embedDocuments(values: string[]): Promise<number[][]> {
  const embeddings: number[][] = [];

  for (let index = 0; index < values.length; index += EMBEDDING_BATCH_SIZE) {
    const batch = values.slice(index, index + EMBEDDING_BATCH_SIZE);
    embeddings.push(...(await getMeetingAiLayer().embedTexts(batch)));
  }

  return embeddings;
}

export async function embedQuery(value: string): Promise<number[]> {
  return getMeetingAiLayer().embedText(value);
}
