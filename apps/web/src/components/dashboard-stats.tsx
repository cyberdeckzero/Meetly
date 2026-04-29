"use client";

import { motion } from "framer-motion";

interface StatProps {
  label: string;
  value: string;
  icon: string;
  trend?: string;
  index: number;
}

function StatCard({ label, value, icon, trend, index }: StatProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="relative group p-6 rounded-3xl border border-white/5 bg-zinc-900/50 backdrop-blur-sm overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-3xl rounded-full -mr-12 -mt-12 group-hover:bg-blue-500/10 transition-colors" />
      
      <div className="flex justify-between items-start mb-4">
        <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-xl">
          {icon}
        </div>
        {trend && (
          <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
            {trend}
          </span>
        )}
      </div>

      <div className="space-y-1">
        <h3 className="text-3xl font-bold text-white tracking-tight">{value}</h3>
        <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{label}</p>
      </div>
    </motion.div>
  );
}

export function DashboardStats({ totalMeetings }: { totalMeetings: number }) {
  const stats = [
    { label: "Total Meetings", value: totalMeetings.toString(), icon: "📊", trend: "+12%" },
    { label: "Action Items", value: "12", icon: "✓", trend: "Active" },
    { label: "AI Insights", value: "84", icon: "✨", trend: "+5.2k" },
    { label: "Hours Saved", value: "24", icon: "⏳", trend: "Peak" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <StatCard key={stat.label} {...stat} index={i} />
      ))}
    </div>
  );
}
