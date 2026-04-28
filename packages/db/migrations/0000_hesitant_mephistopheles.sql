CREATE EXTENSION IF NOT EXISTS vector;
--> statement-breakpoint
CREATE TYPE "meeting_status" AS ENUM ('processing', 'ready', 'failed');
--> statement-breakpoint
CREATE TYPE "meeting_document_kind" AS ENUM ('transcript_chunk', 'summary', 'decision', 'action_item');
--> statement-breakpoint
CREATE TABLE "meetings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(200) NOT NULL,
	"source_file_name" varchar(255) NOT NULL,
	"source_file_type" varchar(64) NOT NULL,
	"transcript" text NOT NULL,
	"summary" jsonb DEFAULT 'null'::jsonb,
	"action_items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"status" "meeting_status" DEFAULT 'processing' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "meeting_documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"meeting_id" uuid NOT NULL,
	"kind" "meeting_document_kind" NOT NULL,
	"source_ref" varchar(120),
	"chunk_index" integer DEFAULT 0 NOT NULL,
	"content" text NOT NULL,
	"embedding" vector(1536) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "meeting_documents" ADD CONSTRAINT "meeting_documents_meeting_id_meetings_id_fk" FOREIGN KEY ("meeting_id") REFERENCES "public"."meetings"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "meeting_documents_meeting_id_idx" ON "meeting_documents" USING btree ("meeting_id");
--> statement-breakpoint
CREATE INDEX "meeting_documents_kind_idx" ON "meeting_documents" USING btree ("kind");
--> statement-breakpoint
CREATE INDEX "meeting_documents_embedding_hnsw_idx" ON "meeting_documents" USING hnsw ("embedding" vector_cosine_ops);
--> statement-breakpoint
CREATE INDEX "meetings_created_at_idx" ON "meetings" USING btree ("created_at");
