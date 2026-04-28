CREATE EXTENSION IF NOT EXISTS vector;
--> statement-breakpoint
DO $$ BEGIN
	CREATE TYPE "meeting_status" AS ENUM ('processing', 'ready', 'failed');
EXCEPTION
	WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
	CREATE TYPE "meeting_document_kind" AS ENUM ('transcript_chunk', 'summary', 'decision', 'action_item');
EXCEPTION
	WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DROP INDEX IF EXISTS "meetings_user_id_idx";
--> statement-breakpoint
ALTER TABLE "meetings" DROP COLUMN IF EXISTS "user_id";
--> statement-breakpoint
ALTER TABLE "meetings" ALTER COLUMN "status" DROP DEFAULT;
--> statement-breakpoint
ALTER TABLE "meetings" ALTER COLUMN "status" TYPE "meeting_status" USING "status"::text::"meeting_status";
--> statement-breakpoint
ALTER TABLE "meetings" ALTER COLUMN "status" SET DEFAULT 'processing';
--> statement-breakpoint
ALTER TABLE "meeting_documents" ALTER COLUMN "kind" TYPE "meeting_document_kind" USING "kind"::text::"meeting_document_kind";
--> statement-breakpoint
DROP INDEX IF EXISTS "meeting_documents_embedding_hnsw_idx";
--> statement-breakpoint
DELETE FROM "meeting_documents" WHERE vector_dims("embedding") IS DISTINCT FROM 1536;
--> statement-breakpoint
ALTER TABLE "meeting_documents" ALTER COLUMN "embedding" TYPE vector(1536) USING "embedding"::vector(1536);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "meeting_documents_embedding_hnsw_idx" ON "meeting_documents" USING hnsw ("embedding" vector_cosine_ops);
