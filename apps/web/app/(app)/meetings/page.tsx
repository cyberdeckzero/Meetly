import Link from "next/link";
import { format } from "date-fns";
import MeetingsLoading from "./loading";
import { headers } from "next/headers";

const API_URL = process.env.API_URL || "http://localhost:3001";

export const dynamic = "force-dynamic";

interface Meeting {
  id: string;
  title: string;
  sourceFileName: string;
  sourceFileType: string;
  status: "processing" | "summary_ready" | "ready" | "failed";
  createdAt: string;
}

async function getMeetings(): Promise<Meeting[]> {
  try {
    const requestHeaders = await headers();
    const response = await fetch(`${API_URL}/meetings`, {
      cache: 'no-store',
      headers: {
        cookie: requestHeaders.get("cookie") ?? "",
      },
    });
    const data = await response.json();
    return data.meetings || [];
  } catch (error) {
    console.error("Failed to fetch meetings:", error);
    return [];
  }
}

export default async function MeetingsPage() {
  const meetings = await getMeetings();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ready":
        return "bg-green-500/10 text-green-400 border border-green-500/20";
      case "processing":
        return "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20";
      case "failed":
        return "bg-red-500/10 text-red-400 border border-red-500/20";
      case "summary_ready":
        return "bg-blue-500/10 text-blue-400 border border-blue-500/20";
      default:
        return "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20";
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="flex justify-between items-center bg-zinc-900/50 p-10 rounded-[32px] border border-white/5 backdrop-blur-xl">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold text-white tracking-tight leading-none">Intelligence Library</h1>
          <p className="text-zinc-500 font-medium">
            Manage and review your indexed meeting intelligence.
          </p>
        </div>
      </div>

      {meetings.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-white/10 rounded-[40px] bg-white/[0.02]">
          <p className="text-zinc-500 mb-8 font-medium italic">No meetings found in your library.</p>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center px-10 py-4 bg-white text-black font-bold rounded-2xl hover:bg-zinc-200 transition-all shadow-xl shadow-white/5 active:scale-95"
          >
            Upload Your First Transcript
          </Link>
        </div>
      ) : (
        <div className="rounded-[32px] border border-white/5 overflow-hidden bg-zinc-900/30 backdrop-blur-xl">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white/[0.03] border-b border-white/5">
              <tr>
                <th className="px-8 py-5 text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">
                  Title & Source
                </th>
                <th className="px-8 py-5 text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">
                  Analysis Date
                </th>
                <th className="px-8 py-5 text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em]">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {meetings.map((meeting) => (
                <tr
                  key={meeting.id}
                  className="hover:bg-white/[0.03] transition-all group"
                >
                  <td className="px-8 py-7">
                    <div className="flex flex-col gap-1">
                      <Link
                        href={`/meetings/${meeting.id}`}
                        className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors leading-tight"
                      >
                        {meeting.title}
                      </Link>
                      <div className="text-xs text-zinc-500 font-medium flex items-center gap-2">
                        <span className="text-blue-500/50">📄</span>
                        {meeting.sourceFileName}
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-7">
                    <div className="text-sm text-zinc-400 font-medium">
                      {format(new Date(meeting.createdAt), "MMMM d, yyyy")}
                    </div>
                    <div className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest mt-1">
                      {format(new Date(meeting.createdAt), "HH:mm")}
                    </div>
                  </td>
                  <td className="px-8 py-7">
                    <span
                      className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${getStatusColor(
                        meeting.status
                      )}`}
                    >
                      {meeting.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
