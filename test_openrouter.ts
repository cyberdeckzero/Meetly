import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText } from "ai";

const apiKey = 'REDACTED_OR_TOKEN';
const openrouter = createOpenRouter({ apiKey });
const model = openrouter("meta-llama/llama-3.1-405b-instruct");

console.log('Testing OpenRouter with Llama model...\n');

(async () => {
  try {
    console.log('Sending test request to OpenRouter...');
    const result = await generateText({
      model,
      prompt: 'Say hello in one sentence.',
    });
    
    console.log('✅ SUCCESS\n');
    console.log('Response:', result.text);
  } catch (error: any) {
    console.log('❌ FAILED\n');
    console.log(`Error: ${error.message}`);
  }
})();
