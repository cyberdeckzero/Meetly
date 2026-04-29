export default function MeetingLoading() {
  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex justify-between items-center bg-zinc-900/50 p-8 rounded-3xl border border-white/5 backdrop-blur-xl">
        <div className="space-y-4">
          <div className="h-10 w-80 bg-white/[0.08] rounded-2xl" />
          <div className="h-4 w-56 bg-white/[0.04] rounded-lg" />
        </div>
        <div className="h-8 w-28 bg-white/[0.06] rounded-full" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="md:col-span-2 space-y-12">
          {/* Chat Interface Skeleton */}
          <div className="bg-zinc-900/40 rounded-[32px] border border-white/5 overflow-hidden backdrop-blur-xl">
            <div className="p-8 border-b border-white/5 space-y-3 bg-white/[0.02]">
              <div className="h-6 w-56 bg-white/[0.08] rounded-lg" />
              <div className="h-4 w-80 bg-white/[0.04] rounded-md" />
            </div>
            <div className="p-8 space-y-4">
              <div className="h-16 bg-white/[0.03] rounded-2xl border border-white/5" />
            </div>
          </div>

          {/* Executive Summary Skeleton */}
          <div className="bg-zinc-900/20 p-12 rounded-[40px] border border-white/5 space-y-8">
            <div className="h-8 w-64 bg-white/[0.08] rounded-xl" />
            <div className="space-y-4">
              <div className="h-4 w-full bg-white/[0.04] rounded-full" />
              <div className="h-4 w-full bg-white/[0.04] rounded-full" />
              <div className="h-4 w-full bg-white/[0.04] rounded-full" />
              <div className="h-4 w-3/4 bg-white/[0.04] rounded-full" />
            </div>
          </div>

          {/* Action Items Skeleton */}
          <div className="space-y-6">
            <div className="h-8 w-48 bg-white/[0.08] rounded-xl ml-2" />
            <div className="grid gap-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-28 bg-zinc-900/30 border border-white/5 rounded-[32px]" />
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Skeleton */}
        <div className="space-y-8">
          <div className="h-80 bg-zinc-950 border border-white/5 rounded-[32px]" />
          <div className="h-64 bg-gradient-to-br from-zinc-800 to-zinc-950 border border-white/5 rounded-[32px]" />
        </div>
      </div>
    </div>
  );
}
