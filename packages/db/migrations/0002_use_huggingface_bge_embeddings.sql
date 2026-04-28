DROP INDEX IF EXISTS "meeting_documents_embedding_hnsw_idx";
--> statement-breakpoint
DELETE FROM "meeting_documents";
--> statement-breakpoint
ALTER TABLE "meeting_documents" ALTER COLUMN "embedding" TYPE vector(384) USING "embedding"::vector(384);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "meeting_documents_embedding_hnsw_idx" ON "meeting_documents" USING hnsw ("embedding" vector_cosine_ops);
