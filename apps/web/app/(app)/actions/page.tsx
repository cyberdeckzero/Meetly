import Link from "next/link";
import { Card } from "@repo/ui";
import { format } from "date-fns";
import { headers } from "next/headers";

const API_URL = process.env.API_URL || "http://localhost:3001";

export const dynamic = "force-dynamic";

interface ActionItem {
  task: string;
  owner: string;
  deadline: string;
  status: string;
}

interface Meeting {
  id: string;
  title: string;
  actionItems: ActionItem[];
  createdAt: string;
}

async function getMeetingsWithActions(): Promise<Meeting[]> {
  try {
    const requestHeaders = await headers();
    const response = await fetch(`${API_URL}/meetings`, {
      cache: 'no-store',
      headers: {
        cookie: requestHeaders.get("cookie") ?? "",
      },
    });
    const data = await response.json();
    if (data.meetings) {
      return data.meetings.filter((m: Meeting) => m.actionItems && m.actionItems.length > 0);
    }
    return [];
  } catch (error) {
    console.error("Failed to fetch meetings:", error);
    return [];
  }
}

export default async function ActionsPage() {
  const meetings = await getMeetingsWithActions();
  const allActionsCount = meetings.reduce((acc, m) => acc + m.actionItems.length, 0);

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="flex justify-between items-end bg-zinc-900/50 p-10 rounded-[32px] border border-white/5 backdrop-blur-xl">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold text-white tracking-tight leading-none">Action Items</h1>
          <p className="text-zinc-500 font-medium">Tasks extracted from your recent conversations.</p>
        </div>
        <div className="text-right">
          <div className="text-5xl font-bold text-blue-500 leading-none">{allActionsCount}</div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-600 mt-2">Active Tasks</div>
        </div>
      </div>

      <div className="space-y-16">
        {meetings.length === 0 ? (
          <Card className="p-24 text-center border-dashed border-white/10 bg-white/[0.02] rounded-[40px]">
            <p className="text-zinc-500 font-medium italic">No action items found across your meetings.</p>
          </Card>
        ) : (
          meetings.map((meeting) => (
            <section key={meeting.id} className="space-y-8">
              <div className="flex items-center justify-between px-4">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center text-2xl text-blue-500 border border-blue-500/10">
                    📄
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">{meeting.title}</h2>
                    <p className="text-xs text-zinc-500 font-medium">
                      Indexed on {format(new Date(meeting.createdAt), "MMMM d, yyyy")}
                    </p>
                  </div>
                </div>
                <Link 
                  href={`/meetings/${meeting.id}`}
                  className="text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-blue-500 transition-colors"
                >
                  View Details →
                </Link>
              </div>

              <div className="grid gap-4">
                {meeting.actionItems.map((item, idx) => (
                  <div 
                    key={idx} 
                    className="group flex items-center justify-between p-8 bg-zinc-900/30 border border-white/5 rounded-[32px] hover:border-blue-500/30 hover:bg-zinc-900/80 transition-all duration-300"
                  >
                    <div className="flex items-center gap-8">
                      <div className="w-8 h-8 rounded-full border-2 border-blue-500/30 flex items-center justify-center group-hover:border-blue-500 transition-all duration-300">
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="space-y-2">
                        <p className="text-lg font-bold text-white group-hover:text-blue-50 transition-colors leading-tight">{item.task}</p>
                        <div className="flex items-center gap-6 text-xs text-zinc-500 font-medium">
                          <span className="flex items-center gap-2">
                            <span className="w-1 h-1 rounded-full bg-zinc-700" />
                            {item.owner}
                          </span>
                          <span className="flex items-center gap-2">
                            <span className="w-1 h-1 rounded-full bg-zinc-700" />
                            Due {item.deadline}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-zinc-800 text-zinc-500 group-hover:bg-blue-500/10 group-hover:text-blue-400 transition-all duration-300">
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
