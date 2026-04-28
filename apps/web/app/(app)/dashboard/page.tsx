"use client";

import { UploadTranscriptForm } from "@/components/upload-transcript-form";

export default function DashboardPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Upload Meeting Transcript</h1>
        <p className="text-muted-foreground">Upload a PDF or text transcript to get started with AI-powered analysis</p>
      </div>
      <UploadTranscriptForm />
    </div>
  );
}
