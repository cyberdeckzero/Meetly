import type { LanguageModelV2 } from "@ai-sdk/provider";
import { google } from "@ai-sdk/google";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { getAppEnv } from "@meeting-intelligence/config";

export function getPrimaryLanguageModel(): LanguageModelV2 {
  const env = getAppEnv();

  if (env.OPENROUTER_API_KEY) {
    const openrouter = createOpenRouter({
      apiKey: env.OPENROUTER_API_KEY,
    });

    return openrouter(env.OPENROUTER_MODEL);
  }

  if (env.GEMINI_API_KEY) {
    return google(env.GEMINI_MODEL);
  }

  throw new Error("No language model available");
}

export function getFallbackLanguageModels(): LanguageModelV2[] {
  const env = getAppEnv();

  if (!env.OPENROUTER_API_KEY) {
    return [];
  }

  if (!env.GEMINI_API_KEY) {
    return [];
  }

  return [google(env.GEMINI_MODEL)];
}
