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

      // Extract all messages from prompt, handling different message structures
      const prompts = options.prompt;
      for (const msg of prompts) {
        let textContent: string | null = null;

        // Handle different content structures
        if (Array.isArray(msg.content)) {
          // Content is already an array
          const textPart = msg.content.find((c: any) => c.type === "text");
          if (textPart && "text" in textPart) {
            textContent = textPart.text;
          }
        } else if (typeof msg.content === "string") {
          // Content is a string
          textContent = msg.content;
        } else if (msg.content && "text" in msg.content) {
          // Content is an object with text property
          textContent = (msg.content as any).text;
        }

        if (textContent && msg.role) {
          messages.push({
            role: msg.role as "user" | "assistant" | "system",
            content: textContent,
          });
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
