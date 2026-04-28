import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const migration = readFileSync(
  new URL("../migrations/0000_hesitant_mephistopheles.sql", import.meta.url),
  "utf8",
);
const driftRepairMigration = readFileSync(
  new URL("../migrations/0001_repair_existing_meeting_schema.sql", import.meta.url),
  "utf8",
);
const huggingFaceEmbeddingMigration = readFileSync(
  new URL("../migrations/0002_use_huggingface_bge_embeddings.sql", import.meta.url),
  "utf8",
);
const summaryReadyMigration = readFileSync(
  new URL("../migrations/0003_add_summary_ready_status.sql", import.meta.url),
  "utf8",
);

test("initial migration enables pgvector before vector columns are created", () => {
  assert.match(migration, /CREATE EXTENSION IF NOT EXISTS vector;/i);
});

test("initial migration does not require stale user ownership columns", () => {
  assert.doesNotMatch(migration, /"user_id"/i);
  assert.doesNotMatch(migration, /meetings_user_id_idx/i);
});

test("initial migration adds a vector similarity index for retrieval", () => {
  assert.match(migration, /meeting_documents_embedding_hnsw_idx/i);
  assert.match(migration, /vector_cosine_ops/i);
});

test("follow-up migration repairs databases that already applied the old user-scoped schema", () => {
  assert.match(driftRepairMigration, /DROP INDEX IF EXISTS "meetings_user_id_idx"/i);
  assert.match(driftRepairMigration, /DROP COLUMN IF EXISTS "user_id"/i);
  assert.match(driftRepairMigration, /meeting_status/i);
  assert.match(driftRepairMigration, /meeting_document_kind/i);
});

test("Hugging Face embedding migration switches retrieval vectors to 384 dimensions", () => {
  assert.match(huggingFaceEmbeddingMigration, /DELETE FROM "meeting_documents"/i);
  assert.match(huggingFaceEmbeddingMigration, /vector\(384\)/i);
  assert.match(huggingFaceEmbeddingMigration, /meeting_documents_embedding_hnsw_idx/i);
});

test("summary-ready migration adds the intermediate processing status", () => {
  assert.match(summaryReadyMigration, /ALTER TYPE "meeting_status" ADD VALUE IF NOT EXISTS 'summary_ready'/i);
});
