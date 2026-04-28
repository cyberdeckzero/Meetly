import { embedText } from "./embeddings/huggingface";

export async function embedDocuments(values: string[]): Promise<number[][]> {
  return Promise.all(values.map((value) => embedText(value)));
}
