export default function MeetingsLoading() {
  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20 animate-pulse">
      <div className="flex justify-between items-center bg-zinc-900/50 p-10 rounded-[32px] border border-white/5 backdrop-blur-xl">
        <div className="space-y-4">
          <div className="h-10 w-64 bg-white/[0.08] rounded-2xl" />
          <div className="h-4 w-96 bg-white/[0.04] rounded-lg" />
        </div>
      </div>

      <div className="rounded-[32px] border border-white/5 overflow-hidden bg-zinc-900/30 backdrop-blur-xl">
        <div className="bg-white/[0.03] h-16 border-b border-white/5 flex items-center px-10 gap-8">
          <div className="h-3 w-32 bg-white/[0.05] rounded-full" />
          <div className="h-3 w-32 bg-white/[0.05] rounded-full" />
          <div className="h-3 w-32 bg-white/[0.05] rounded-full ml-auto" />
        </div>
        <div className="divide-y divide-white/5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="px-10 py-8 flex items-center gap-10">
              <div className="flex items-center gap-6 flex-1">
                <div className="w-14 h-14 rounded-2xl bg-white/[0.05]" />
                <div className="space-y-3">
                  <div className="h-5 w-72 bg-white/[0.08] rounded-lg" />
                  <div className="h-3 w-48 bg-white/[0.04] rounded-md" />
                </div>
              </div>
              <div className="h-4 w-40 bg-white/[0.04] rounded-lg" />
              <div className="h-8 w-28 bg-white/[0.06] rounded-full ml-auto" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
