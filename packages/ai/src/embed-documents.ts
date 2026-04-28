import { embedText, embedTexts } from "./embeddings/huggingface";

const EMBEDDING_BATCH_SIZE = 16;

export async function embedDocuments(values: string[]): Promise<number[][]> {
  const embeddings: number[][] = [];

  for (let index = 0; index < values.length; index += EMBEDDING_BATCH_SIZE) {
    const batch = values.slice(index, index + EMBEDDING_BATCH_SIZE);
    embeddings.push(...(await embedTexts(batch)));
  }

  return embeddings;
}

export async function embedQuery(value: string): Promise<number[]> {
  return embedText(value);
}
