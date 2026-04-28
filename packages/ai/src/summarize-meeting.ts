import { generateObject } from "ai";
import { meetingSummarySchema } from "@meeting-intelligence/validation";
import { buildMeetingSummaryPrompt } from "./prompts/summarize-meeting";
import {
  getFallbackLanguageModels,
  getPrimaryLanguageModel,
} from "./provider";

type SummarizeMeetingInput = {
  transcript: string;
};

export async function summarizeMeeting(input: SummarizeMeetingInput) {
  const prompt = buildMeetingSummaryPrompt(input.transcript);
  const models = [getPrimaryLanguageModel(), ...getFallbackLanguageModels()];
  let lastError: unknown;

  for (const model of models) {
    try {
      console.log(`\n📝 Attempting summarization with model: ${model.modelId}`);
      const result = await generateObject({
        model,
        schema: meetingSummarySchema,
        system: prompt.system,
        prompt: prompt.prompt,
      });

      console.log(`✅ Summarization successful with ${model.modelId}`);
      return result.object;
    } catch (error) {
      console.log(`❌ Model ${model.modelId} failed: ${error instanceof Error ? error.message : String(error)}`);
      lastError = error;
    }
  }

  throw lastError ?? new Error("No language model is configured for meeting summarization.");
}
