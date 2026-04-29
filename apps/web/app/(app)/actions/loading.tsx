export default function ActionsLoading() {
  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex justify-between items-end bg-zinc-900/50 p-10 rounded-[32px] border border-white/5 backdrop-blur-xl">
        <div className="space-y-4">
          <div className="h-10 w-72 bg-white/[0.08] rounded-2xl" />
          <div className="h-4 w-[400px] bg-white/[0.04] rounded-lg" />
        </div>
        <div className="text-right space-y-3">
          <div className="h-12 w-16 bg-white/[0.1] rounded-2xl ml-auto" />
          <div className="h-3 w-24 bg-white/[0.04] rounded-full" />
        </div>
      </div>

      {/* Action Items Groups Skeleton */}
      <div className="space-y-16">
        {[1, 2].map((group) => (
          <section key={group} className="space-y-8">
            <div className="flex items-center justify-between px-4">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-white/[0.05]" />
                <div className="space-y-3">
                  <div className="h-6 w-56 bg-white/[0.08] rounded-lg" />
                  <div className="h-3 w-40 bg-white/[0.04] rounded-md" />
                </div>
              </div>
              <div className="h-4 w-32 bg-white/[0.04] rounded-lg" />
            </div>

            <div className="grid gap-4">
              {[1, 2, 3].map((item) => (
                <div key={item} className="p-8 bg-zinc-900/30 border border-white/5 rounded-[32px] flex items-center justify-between">
                  <div className="flex items-center gap-8 flex-1">
                    <div className="w-8 h-8 rounded-full border-2 border-white/[0.05]" />
                    <div className="space-y-4 flex-1">
                      <div className="h-5 w-1/2 bg-white/[0.08] rounded-lg" />
                      <div className="flex gap-6">
                        <div className="h-3 w-24 bg-white/[0.04] rounded-full" />
                        <div className="h-3 w-28 bg-white/[0.04] rounded-full" />
                      </div>
                    </div>
                  </div>
                  <div className="h-8 w-24 bg-white/[0.06] rounded-full" />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
