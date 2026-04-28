import { generateObject } from "ai";
import { meetingAnswerSchema } from "@meeting-intelligence/validation";
import { buildQuestionAnswerPrompt } from "./prompts/answer-question";
import {
  getFallbackLanguageModels,
  getPrimaryLanguageModel,
} from "./provider";

type MeetingQuestionContext = {
  id: string;
  kind: string;
  content: string;
};

type AnswerMeetingQuestionInput = {
  question: string;
  context: MeetingQuestionContext[];
};

export async function answerMeetingQuestion(input: AnswerMeetingQuestionInput) {
  const prompt = buildQuestionAnswerPrompt(input);
  const models = [getPrimaryLanguageModel(), ...getFallbackLanguageModels()];
  let lastError: unknown;

  for (const model of models) {
    try {
      const result = await generateObject({
        model,
        schema: meetingAnswerSchema,
        system: prompt.system,
        prompt: prompt.prompt,
      });

      return result.object;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError ?? new Error("No language model is configured for meeting question answering.");
}
