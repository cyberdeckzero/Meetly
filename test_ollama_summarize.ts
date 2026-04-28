import { summarizeMeeting } from '@meeting-intelligence/ai';

const shortTranscript = `
ALICE: Hi everyone, good morning.
BOB: Morning! Let's start the Q2 planning.
ALICE: Great. What are our priorities?
BOB: Performance and security.
CHARLIE: I agree. Let's focus on those.
`;

console.log('Testing meeting summarization with Ollama...\n');

(async () => {
  try {
    console.log('Sending transcript to summarization service...');
    const summary = await summarizeMeeting({ transcript: shortTranscript });
    
    console.log('✅ SUCCESS\n');
    console.log('Summary:', JSON.stringify(summary, null, 2));
  } catch (error: any) {
    console.log('❌ FAILED\n');
    console.log(`Error: ${error.message}`);
    console.log('Stack:', error.stack?.split('\n').slice(0, 5).join('\n'));
  }
})();
