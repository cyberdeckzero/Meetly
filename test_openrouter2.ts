import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText } from "ai";

const apiKey = 'REDACTED_OR_TOKEN';
const openrouter = createOpenRouter({ apiKey });

// Try different models that are known to be on OpenRouter
const modelsToTry = [
  "openai/gpt-3.5-turbo",
  "openai/gpt-4",
  "anthropic/claude-3-haiku",
];

console.log('Testing OpenRouter with different models...\n');

(async () => {
  for (const modelName of modelsToTry) {
    try {
      console.log(`Trying ${modelName}...`);
      const model = openrouter(modelName);
      const result = await generateText({
        model,
        prompt: 'Say "test" in one word.',
        maxTokens: 10,
      });
      
      console.log(`✅ SUCCESS with ${modelName}\n`);
      console.log('Response:', result.text.substring(0, 50), '\n');
      break;
    } catch (error: any) {
      console.log(`❌ Failed: ${error.message}\n`);
    }
  }
})();
