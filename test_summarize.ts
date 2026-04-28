import { summarizeMeeting } from './packages/ai/src/summarize-meeting';

const shortTranscript = `
PARTICIPANT A: Good morning everyone. Let's start the meeting.
PARTICIPANT B: Thanks for having me. I wanted to discuss the Q2 roadmap.
PARTICIPANT A: Great. What are the top priorities?
PARTICIPANT B: We need to focus on performance optimization and security hardening.
PARTICIPANT A: Sounds good. Let me add that to the action items.
`;

console.log('Testing meeting summarization...\n');

(async () => {
  try {
    console.log('Sending transcript to summarization service...');
    const summary = await summarizeMeeting({ transcript: shortTranscript });
    
    console.log('✅ SUCCESS\n');
    console.log('Summary:', JSON.stringify(summary, null, 2));
  } catch (error: any) {
    console.log('❌ FAILED\n');
    console.log(`Error: ${error.message}`);
    console.log('Stack:', error.stack);
  }
})();
