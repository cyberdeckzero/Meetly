export default function AppLoading() {
  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20 animate-pulse">
      {/* Header Skeleton */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pt-4">
        <div className="space-y-4">
          <div className="h-12 w-80 bg-white/[0.08] rounded-2xl" />
          <div className="h-4 w-[450px] bg-white/[0.04] rounded-lg" />
        </div>
        <div className="flex gap-4">
          <div className="h-14 w-36 bg-white/[0.05] rounded-2xl" />
          <div className="h-14 w-36 bg-white/[0.05] rounded-2xl" />
        </div>
      </div>

      {/* Stats Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-zinc-900/40 rounded-[32px] border border-white/5 p-8 space-y-4 backdrop-blur-sm">
            <div className="h-4 w-24 bg-white/[0.04] rounded-full" />
            <div className="h-10 w-16 bg-white/[0.08] rounded-xl" />
          </div>
        ))}
      </div>

      {/* Main Content Area Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-12">
          {/* Upload Section Skeleton */}
          <div className="h-80 bg-zinc-900/30 rounded-[40px] border border-white/5 border-dashed" />
          
          {/* Recent Meetings Skeleton */}
          <section className="space-y-6">
            <div className="h-8 w-48 bg-white/[0.08] rounded-xl ml-2" />
            <div className="grid gap-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center justify-between p-7 rounded-[32px] border border-white/5 bg-zinc-900/20">
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 rounded-2xl bg-white/[0.05]" />
                    <div className="space-y-3">
                      <div className="h-5 w-64 bg-white/[0.08] rounded-lg" />
                      <div className="h-3 w-40 bg-white/[0.04] rounded-md" />
                    </div>
                  </div>
                  <div className="h-6 w-20 bg-white/[0.06] rounded-full mr-4" />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar Skeleton */}
        <div className="space-y-8">
          <div className="h-96 bg-zinc-950 border border-white/5 rounded-[32px]" />
          <div className="h-64 bg-gradient-to-br from-zinc-800 to-zinc-950 border border-white/5 rounded-[32px]" />
        </div>
      </div>
    </div>
  );
}
