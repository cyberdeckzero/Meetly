import { HfInference } from '@huggingface/inference';

const apiKey = process.env.HUGGINGFACE_API_KEY || 'REDACTED_HF_TOKEN';
const model = 'BAAI/bge-small-en-v1.5';

console.log('Testing HuggingFace Embeddings...');
console.log(`API Key: ${apiKey.slice(0, 10)}...`);
console.log(`Model: ${model}\n`);

const hf = new HfInference(apiKey);

(async () => {
  try {
    console.log('Sending embedding request...');
    const result = await hf.featureExtraction({
      model,
      inputs: 'This is a test sentence for embeddings.',
    });
    
    console.log('✅ SUCCESS');
    console.log(`Response type: ${typeof result}`);
    console.log(`Is array: ${Array.isArray(result)}`);
    console.log(`Length: ${Array.isArray(result) ? result.length : 'N/A'}`);
    
    if (Array.isArray(result) && Array.isArray(result[0])) {
      console.log(`First embedding length: ${result[0].length}`);
      console.log(`Sample values: ${(result[0] as number[]).slice(0, 5).join(', ')}`);
    }
  } catch (error: any) {
    console.log('❌ FAILED');
    console.log(`Error: ${error.message}`);
    if (error.response) {
      console.log(`Status: ${error.response.status}`);
      console.log(`Headers:`, error.response.headers);
    }
  }
})();
