import { extractTextFromPdf } from './apps/api/src/server/parsers/pdf';
import { summarizeMeeting } from './packages/ai/src/summarize-meeting';
import { embedDocuments } from './packages/ai/src/embed-documents';
import fs from 'fs';

console.log('Testing full PDF processing pipeline...\n');

(async () => {
  try {
    // 1. Extract text from PDF
    console.log('1. Extracting text from PDF...');
    const pdfBuffer = fs.readFileSync('/home/raghav-sharma/Meeting Summarizer/transcript.pdf');
    const transcript = await extractTextFromPdf(pdfBuffer);
    console.log(`   ✅ Extracted ${transcript.length} characters\n`);
    
    // 2. Summarize
    console.log('2. Summarizing meeting...');
    const summary = await summarizeMeeting({ transcript });
    console.log(`   ✅ Summary generated\n`);
    console.log(`   Executive Summary: ${summary.executiveSummary.substring(0, 100)}...\n`);
    
    // 3. Create documents
    console.log('3. Creating document drafts...');
    const documents = [
      summary.executiveSummary,
      ...summary.keyDecisions.slice(0, 3),
    ];
    console.log(`   ✅ Created ${documents.length} documents\n`);
    
    // 4. Embed documents
    console.log('4. Embedding documents...');
    const embeddings = await embedDocuments(documents);
    console.log(`   ✅ Generated ${embeddings.length} embeddings\n`);
    console.log(`   First embedding length: ${embeddings[0]?.length || 'N/A'}\n`);
    
    console.log('✅ ALL TESTS PASSED');
  } catch (error: any) {
    console.log('❌ FAILED\n');
    console.log(`Error: ${error.message}`);
    console.log('Stack:', error.stack);
  }
})();
