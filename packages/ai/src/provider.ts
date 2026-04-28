import type { LanguageModelV2 } from "@ai-sdk/provider";
import { google } from "@ai-sdk/google";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { createOllamaModel } from "./providers/ollama";
import { getAppEnv } from "@meeting-intelligence/config";

export function getPrimaryLanguageModel(): LanguageModelV2 {
  const env = getAppEnv();

  // Primary: Ollama with Gemma
  try {
    return createOllamaModel({
      baseUrl: env.OLLAMA_BASE_URL,
      model: env.OLLAMA_MODEL,
      temperature: 0.7,
    });
  } catch (error) {
    console.warn("Ollama not available, falling back to OpenRouter/Gemini");
  }

  // Fallback 1: OpenRouter
  if (env.OPENROUTER_API_KEY) {
    const openrouter = createOpenRouter({
      apiKey: env.OPENROUTER_API_KEY,
    });

    return openrouter(env.OPENROUTER_MODEL);
  }

  // Fallback 2: Google Gemini
  return google(env.GEMINI_MODEL);
}

export function getFallbackLanguageModels(): LanguageModelV2[] {
  const env = getAppEnv();
  const fallbacks: LanguageModelV2[] = [];

  // Fallback 1: OpenRouter
  if (env.OPENROUTER_API_KEY) {
    const openrouter = createOpenRouter({
      apiKey: env.OPENROUTER_API_KEY,
    });
    fallbacks.push(openrouter(env.OPENROUTER_MODEL));
  }

  // Fallback 2: Google Gemini
  if (env.GEMINI_API_KEY) {
    fallbacks.push(google(env.GEMINI_MODEL));
  }

  return fallbacks;
}
