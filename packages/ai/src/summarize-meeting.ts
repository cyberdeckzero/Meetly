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
      const result = await generateObject({
        model,
        schema: meetingSummarySchema,
        system: prompt.system,
        prompt: prompt.prompt,
      });

      return result.object;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError ?? new Error("No language model is configured for meeting summarization.");
}
