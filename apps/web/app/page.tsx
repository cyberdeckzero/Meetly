"use client";

import { Button } from "@repo/ui-components";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="border-b border-border bg-background sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="text-xl font-bold">Meeting Summarizer</div>
          <div className="flex gap-4">
            <Link href="/pricing" className="text-sm hover:text-primary">Pricing</Link>
            <Link href="/sign-in" className="text-sm hover:text-primary">Sign In</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center bg-gradient-to-b from-background to-muted px-4 py-20">
        <div className="max-w-2xl text-center space-y-8">
          <h1 className="text-5xl font-bold tracking-tight">
            Extract Intelligence from Your Meetings
          </h1>
          <p className="text-xl text-muted-foreground">
            Get AI-powered summaries, action items, and insights from any meeting transcript in seconds.
          </p>
          <div className="flex gap-4 justify-center pt-4">
            <Button className="px-8 py-6 text-lg">
              <Link href="/sign-up">Get Started Free</Link>
            </Button>
            <Button variant="outline" className="px-8 py-6 text-lg">
              <Link href="/pricing">View Pricing</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-background border-t border-border py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: "Smart Summaries", desc: "Get concise meeting summaries powered by AI" },
              { title: "Action Items", desc: "Automatically extract tasks and ownership" },
              { title: "Search", desc: "Full-text search across all your meeting content" }
            ].map((feature) => (
              <div key={feature.title} className="p-6 border border-border rounded-lg bg-card hover:border-primary transition-colors">
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2026 Meeting Summarizer. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
