# Technology Stack: Summarization & RAG

## 🤖 SUMMARIZATION (AI/LLM Side)

### What We Use:
```
Input: Meeting transcript (text)
          ↓
    LLM Provider (picks one):
    ├─ OpenRouter API (GPT-3.5-Turbo, Claude, etc)
    ├─ Ollama local (llama3.2)
    └─ Google Gemini API (fallback)
          ↓
    generateObject() from "ai" SDK
          ↓
Output: Structured JSON with:
  • Executive summary
  • Key decisions (list)
  • Action items (with owner, deadline, status)
```

### Libraries:
- **@ai-sdk/provider** - Abstract interface for any LLM
- **@openrouter/ai-sdk-provider** - OpenRouter integration
- **@ai-sdk/google** - Google Gemini integration
- **Custom Ollama provider** - Local LLM integration (packages/ai/src/providers/ollama.ts)

### Files Involved:
```
packages/ai/
├── src/
│   ├── summarize-meeting.ts       ← Main summarization logic
│   ├── provider.ts                 ← LLM selection/fallbacks
│   ├── providers/
│   │   └── ollama.ts              ← Local model connector
│   └── prompts/
│       └── summarize-meeting.ts   ← System prompt engineering
```

### Flow:
```
1. receive transcript
2. build prompt with system instructions
3. try LLM providers in order (OpenRouter → Ollama → Gemini)
4. parse structured output into MeetingSummary schema
5. return JSON with summary/decisions/action items
```

---

## 🔍 RAG (Retrieval Augmented Generation)

### What RAG Does:
Instead of just summarizing, RAG lets you **ask questions about the meeting**:
```
User Question: "What were the deadlines mentioned?"
        ↓
    Find relevant chunks from meeting
        ↓
    Combine with LLM to generate answer
        ↓
Output: "According to the meeting, Q2 launch is June 30..."
```

### Components:

#### 1. **Embeddings** (Converting text to vectors)
```
Text: "Q2 roadmap includes performance optimization"
       ↓
HuggingFace Model: BAAI/bge-small-en-v1.5
       ↓
Vector: [0.23, -0.15, 0.89, ..., 0.42] (384 dimensions)
```

**Library**: @huggingface/inference
**Model**: BAAI/bge-small-en-v1.5 (small, fast, free)
**What it does**: Turns text into "meaning vectors" for similarity search

#### 2. **Vector Database** (PostgreSQL with pgvector)
```
Meeting Documents:
├─ Executive summary          → [vector] → stored in DB
├─ Key decision #1            → [vector] → stored in DB
├─ Key decision #2            → [vector] → stored in DB
├─ Transcript chunk #1        → [vector] → stored in DB
├─ Transcript chunk #2        → [vector] → stored in DB
└─ Action item #1             → [vector] → stored in DB
```

**Technology**: PostgreSQL + pgvector extension
**Files**: packages/db/ (Drizzle ORM schema)

#### 3. **RAG Pipeline** (Search + Answer)

```
User Question: "What's the deadline?"
       ↓
Embed Question: [0.19, -0.22, 0.85, ...] (same 384-dim format)
       ↓
Search PostgreSQL with pgvector:
  SELECT content FROM documents
  WHERE similarity(embedding, question_embedding) > 0.7
  ORDER BY similarity DESC
  LIMIT 6
       ↓
Get Top 6 Relevant Chunks from DB
       ↓
Feed to LLM with context:
  "Here's the meeting context: [chunks...]
   Based on this, answer: What's the deadline?"
       ↓
Output: Answer grounded in meeting content
```

### Files Involved:
```
packages/ai/
├── src/
│   ├── embed-documents.ts         ← Batch embedding
│   ├── answer-meeting-question.ts ← RAG answer generation
│   └── embeddings/
│       └── huggingface.ts         ← HF embedding API

packages/db/
├── src/
│   ├── schema.ts                  ← Database tables
│   └── search.ts                  ← Vector search queries

apps/api/
├── src/
│   ├── routes/
│   │   ├── meetings.ts            ← POST /meetings, /meetings/:id/questions
│   │   └── search.ts              ← POST /search (cross-meeting)
│   └── server/
│       ├── retrieval/
│       │   └── chunk-transcript.ts ← Text chunking (overlap strategy)
│       └── services/
│           ├── meeting-intelligence.ts ← PDF→Summary→Embed→Store
│           └── meeting-question-service.ts ← RAG answering
```

---

## 📊 Side-by-Side Comparison

| Aspect | Summarization | RAG |
|--------|---------------|-----|
| **Purpose** | Extract key info from transcript | Answer questions about meeting |
| **Input** | Full transcript text | User question + meeting data |
| **Processing** | LLM generates summary | Search + LLM synthesis |
| **Output** | Structured summary (JSON) | Natural language answer |
| **Dependencies** | LLM provider only | Embeddings + Vector DB + LLM |
| **Speed** | ~30-60 seconds | <1 second (search) + 5-10s (LLM) |
| **Cost** | Per token to LLM | Low (HF embeddings free, search is DB lookup) |
| **Main Tech** | OpenRouter/Ollama/Gemini | HuggingFace + PostgreSQL + pgvector |

---

## 🔄 Complete Flow: PDF → Summary → RAG

```
1. USER UPLOADS PDF
   ↓
2. EXTRACT TEXT
   Library: pdf-parse
   ↓
3. CREATE SUMMARY
   Tool: LLM (OpenRouter/Ollama/Gemini)
   Output: { summary, decisions, actionItems }
   ↓
4. CHUNK & EMBED ALL DOCUMENTS
   - Summary → embed
   - Each decision → embed
   - Each action item → embed
   - Transcript chunks (5KB each) → embed all
   Library: HuggingFace (BAAI/bge-small-en-v1.5)
   ↓
5. STORE IN DATABASE
   Meeting + all documents + embeddings → PostgreSQL
   ↓
6. USER ASKS QUESTION
   ↓
7. SEARCH (RAG)
   Question embedding → find top 6 similar chunks
   ↓
8. GENERATE ANSWER
   LLM reads: "Context: [top chunks]... Answer: [question]"
   Output: Grounded answer with citations
```

---

## 💾 Database Schema (Simplified)

```sql
meetings
├── id (UUID)
├── title (string)
├── transcript (text, 79KB)
└── status (processing/completed/failed)

meeting_documents
├── id (UUID)
├── meeting_id (FK)
├── kind (summary|decision|action_item|transcript_chunk)
├── content (text, 100-5000 chars)
├── embedding (vector[384])  ← HuggingFace embedding
├── sourceRef (string, e.g., "decision:1")
└── chunkIndex (int, for transcript chunks)
```

When you ask a question:
1. Embed the question (384 dims)
2. Find documents with similar embedding
3. Pass those to LLM with question

---

## 🎯 Key Insight

**Summarization**: One-time process when PDF uploaded
- "What happened in this meeting?" ← LLM answers

**RAG**: Repeated queries on stored meeting data
- "What was the deadline?" ← Search + LLM answers
- "Who owns the marketing task?" ← Search + LLM answers
- "Compare performance priorities across meetings" ← Multi-meeting search + LLM

RAG makes the system **memory-based** - you have a database of meetings that can be searched and queried.

---

## 📦 Tech Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **API** | Node.js + TypeScript | Handle requests |
| **PDF Parsing** | pdf-parse | Extract text |
| **Summarization** | OpenRouter/Ollama/Gemini | Generate summaries |
| **Embeddings** | HuggingFace API | Convert text to vectors |
| **Database** | PostgreSQL + pgvector | Store meetings + embeddings |
| **ORM** | Drizzle ORM | Type-safe DB queries |
| **Vector Search** | pgvector extension | Find similar documents |
| **AI SDK** | Vercel AI SDK | Unified LLM interface |

