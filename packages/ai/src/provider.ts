import type { LanguageModelV2 } from "@ai-sdk/provider";
import { google } from "@ai-sdk/google";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { createOllamaModel } from "./providers/ollama";
import { getAppEnv } from "@meeting-intelligence/config";

export function getPrimaryLanguageModel(): LanguageModelV2 {
  const env = getAppEnv();

  // Primary: Ollama local model (no quota limits, fast, reliable)
  try {
    const model = createOllamaModel({
      baseUrl: env.OLLAMA_BASE_URL,
      model: env.OLLAMA_MODEL,
      temperature: 0.7,
    });
    console.log(`✅ Using Ollama (${env.OLLAMA_MODEL}) as primary model`);
    return model;
  } catch (error) {
    console.warn(`❌ Ollama unavailable: ${error instanceof Error ? error.message : String(error)}`);
  }

  // Fallback 1: OpenRouter with GPT-3.5 (when Ollama unavailable)
  if (env.OPENROUTER_API_KEY) {
    const openrouter = createOpenRouter({
      apiKey: env.OPENROUTER_API_KEY,
    });
    console.log("✅ Using OpenRouter (gpt-3.5-turbo) as fallback");
    return openrouter("openai/gpt-3.5-turbo");
  }

  // Fallback 2: Google Gemini (last resort)
  console.log("✅ Using Google Gemini as last resort");
  return google(env.GEMINI_MODEL);
}

export function getFallbackLanguageModels(): LanguageModelV2[] {
  const env = getAppEnv();
  const fallbacks: LanguageModelV2[] = [];

  // Fallback 1: OpenRouter (if Ollama failed)
  if (env.OPENROUTER_API_KEY) {
    const openrouter = createOpenRouter({
      apiKey: env.OPENROUTER_API_KEY,
    });
    console.log("Adding OpenRouter to fallbacks");
    fallbacks.push(openrouter("openai/gpt-3.5-turbo"));
  }

  return fallbacks;
}
