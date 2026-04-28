import {
  LanguageModelV2,
  LanguageModelV2CallOptions,
} from "@ai-sdk/provider";

export interface OllamaParams {
  baseUrl: string;
  model: string;
  temperature?: number;
  topP?: number;
  topK?: number;
}

export function createOllamaModel(params: OllamaParams): LanguageModelV2 {
  const { baseUrl, model, temperature = 0.7, topP = 1, topK = 40 } = params;

  return {
    specificationVersion: "v2",
    modelId: `ollama/${model}`,
    provider: "ollama",
    supportedUrls: {},

    async doGenerate(options: LanguageModelV2CallOptions): Promise<any> {
      const messages: Array<{
        role: "user" | "assistant" | "system";
        content: string;
      }> = [];

      // Extract system message from prompt if it exists
      const prompts = options.prompt;
      for (const msg of prompts) {
        if (msg.role === "user") {
          const textContent = msg.content.find((c) => c.type === "text");
          if (textContent && "text" in textContent) {
            messages.push({
              role: "user",
              content: textContent.text,
            });
          }
        } else if (msg.role === "assistant") {
          const textContent = msg.content.find((c) => c.type === "text");
          if (textContent && "text" in textContent) {
            messages.push({
              role: "assistant",
              content: textContent.text,
            });
          }
        }
      }

      try {
        const response = await fetch(`${baseUrl}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model,
            messages,
            temperature: options.temperature ?? temperature,
            top_p: options.topP ?? topP,
            top_k: topK,
            stream: false,
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `Ollama API error: ${response.status} - ${errorText}`,
          );
        }

        const data = (await response.json()) as {
          message?: { content: string };
          response?: string;
        };

        const content = data.message?.content || data.response || "";

        return {
          content: [
            {
              type: "text",
              text: content,
            },
          ],
          finishReason: "stop",
          usage: {
            inputTokens: undefined,
            outputTokens: undefined,
          },
          warnings: [],
        };
      } catch (error) {
        throw new Error(
          `Failed to call Ollama API at ${baseUrl}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    },

    async doStream(options: LanguageModelV2CallOptions): Promise<any> {
      throw new Error("Streaming is not yet supported for Ollama provider");
    },
  };
}






