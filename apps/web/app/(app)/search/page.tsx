"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Input } from "@repo/ui";
import { format } from "date-fns";
import { GlobalSearchPanel } from "@/components/global-search-panel";

interface Meeting {
  id: string;
  title: string;
  sourceFileName: string;
  createdAt: string;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMeetings() {
      try {
        const response = await fetch("/api/meetings");
        const data = await response.json();
        if (data.meetings) {
          setMeetings(data.meetings);
        }
      } catch (error) {
        console.error("Failed to fetch meetings:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchMeetings();
  }, []);

  const filteredMeetings = meetings.filter(m => 
    m.title.toLowerCase().includes(query.toLowerCase()) || 
    m.sourceFileName.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-16 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="text-center space-y-6 pt-10">
        <h1 className="text-6xl font-bold text-white tracking-tight leading-none">Deep Research</h1>
        <p className="text-zinc-500 max-w-xl mx-auto text-lg font-medium leading-relaxed">
          Ask grounded questions across every indexed transcript, decision, and action item.
        </p>
      </div>

      <div className="max-w-4xl mx-auto">
        <GlobalSearchPanel />
      </div>

      <div className="relative max-w-3xl mx-auto group">
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-[32px] blur-xl opacity-0 group-focus-within:opacity-100 transition duration-1000" />
        <div className="relative">
          <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
            <svg className="w-6 h-6 text-zinc-500 group-focus-within:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <Input 
            className="h-20 pl-16 pr-8 bg-zinc-900/40 backdrop-blur-2xl border-white/5 text-2xl text-white placeholder:text-zinc-700 rounded-[28px] focus:ring-blue-500/30 transition-all shadow-2xl shadow-black/40"
            placeholder="Search by title or filename..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-2 opacity-40 group-focus-within:opacity-100 transition-opacity">
            <span className="px-2 py-1 bg-white/5 rounded-lg text-[10px] font-bold text-zinc-500 border border-white/10 uppercase tracking-widest">⌘ K</span>
          </div>
        </div>
      </div>

      <div className="space-y-8 max-w-4xl mx-auto">
        <div className="flex justify-between items-end px-4">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-600">
            {query ? `Search Results (${filteredMeetings.length})` : "Recently Indexed"}
          </h2>
        </div>

        <div className="grid gap-4">
          {loading ? (
            Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-24 bg-white/[0.02] animate-pulse rounded-[28px] border border-white/5" />
            ))
          ) : filteredMeetings.length === 0 ? (
            <div className="text-center py-24 bg-zinc-900/20 rounded-[40px] border border-dashed border-white/5">
              <p className="text-zinc-500 font-medium italic leading-relaxed">No matches found for <span className="text-zinc-300">&quot;{query}&quot;</span></p>
            </div>
          ) : (
            filteredMeetings.map((meeting) => (
              <Link 
                key={meeting.id} 
                href={`/meetings/${meeting.id}`}
                className="group flex items-center justify-between p-7 bg-zinc-900/30 border border-white/5 rounded-[32px] hover:border-blue-500/30 hover:bg-zinc-900/80 transition-all duration-300"
              >
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-500 border border-white/5">
                    📄
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors leading-tight">{meeting.title}</h3>
                    <p className="text-xs text-zinc-500 font-medium mt-1">{meeting.sourceFileName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-zinc-400 font-medium">
                    {format(new Date(meeting.createdAt), "MMM d, yyyy")}
                  </p>
                  <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest mt-1">Processed</p>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
