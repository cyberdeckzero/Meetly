import type { LanguageModelV2 } from "@ai-sdk/provider";
import { createOllamaModel } from "./providers/ollama";
import { getAppEnv } from "@meeting-intelligence/config";

export function getPrimaryLanguageModel(): LanguageModelV2 {
  const env = getAppEnv();

  return createOllamaModel({
    baseUrl: env.OLLAMA_BASE_URL,
    model: env.OLLAMA_MODEL,
    temperature: 0.7,
  });
}

export function getFallbackLanguageModels(): LanguageModelV2[] {
  return [];
}
