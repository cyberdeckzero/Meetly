"use client";

import { Logo } from "@/components/shared/logo";
import Link from "next/link";
import { motion } from "framer-motion";
import { Spotlight } from "@/components/ui/spotlight";
import { FlipWords } from "@/components/ui/flip-words";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { InfiniteMovingCards } from "@/components/ui/infinite-moving-cards";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { cn } from "@repo/ui";

const flipWords = ["summaries", "action items", "decisions", "insights"];

const testimonials = [
  { quote: "Replaced 2 hours of manual note review with a 30-second upload. The RAG search alone pays for itself.", name: "Sarah Chen", title: "VP Engineering, Dataflow" },
  { quote: "Our team's meeting follow-through improved 40% in the first month. Action items never fall through the cracks now.", name: "Marcus Johnson", title: "Head of Product, NovaTech" },
  { quote: "The semantic search is uncanny. I asked 'who owns the API redesign?' and it pulled the exact quote from a meeting two weeks ago.", name: "Priya Patel", title: "CTO, Meridian Labs" },
  { quote: "We went from 'I think someone mentioned that...' to 'here's the transcript, citation, and owner.' Game changer.", name: "David Kim", title: "Engineering Manager, Cloudpeak" },
  { quote: "Finally, a meeting tool that doesn't just transcribe — it actually thinks. The classified items feature is brilliant.", name: "Elena Rodriguez", title: "Director of Ops, Synapse AI" },
];

const features = [
  {
    title: "Instant AI Summaries",
    description: "Upload any transcript and get a structured executive summary, key decisions, and classified items in seconds — not hours.",
    icon: <DocumentIcon />,
    header: <FeatureHeaderSkeleton gradient="from-blue-500/20 to-cyan-500/20" />,
    className: "md:col-span-2",
  },
  {
    title: "Action Item Extraction",
    description: "Every task, owner, deadline, and commitment extracted automatically with confidence scoring.",
    icon: <ChecklistIcon />,
    header: <FeatureHeaderSkeleton gradient="from-purple-500/20 to-pink-500/20" />,
    className: "md:col-span-1",
  },
  {
    title: "Ask Anything (RAG)",
    description: "Ask natural language questions grounded in your actual transcripts with cited sources.",
    icon: <SearchIcon />,
    header: <FeatureHeaderSkeleton gradient="from-emerald-500/20 to-teal-500/20" />,
    className: "md:col-span-1",
  },
  {
    title: "Meeting Intelligence Dashboard",
    description: "Track all meetings, action item status, decision history, and search across your entire archive.",
    icon: <DashboardIcon />,
    header: <FeatureHeaderSkeleton gradient="from-orange-500/20 to-amber-500/20" />,
    className: "md:col-span-2",
  },
];

const steps = [
  { step: "01", title: "Upload", desc: "Drop a TXT or PDF transcript — our parser handles the rest." },
  { step: "02", title: "Process", desc: "AI extracts summaries, decisions, action items, and builds a RAG index." },
  { step: "03", title: "Search", desc: "Ask anything. Get grounded answers with citations from your meetings." },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-blue-500/30 overflow-hidden">
      {/* ── Nav ── */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/60 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Logo />
          <div className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500 hover:text-white transition-colors">Features</Link>
            <Link href="#how-it-works" className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500 hover:text-white transition-colors">How it Works</Link>
            <Link href="#testimonials" className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500 hover:text-white transition-colors">Testimonials</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/sign-in" className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-400 hover:text-white transition-colors px-4 py-2">Sign In</Link>
            <Link href="/sign-up">
              <HoverBorderGradient containerClassName="rounded-full" className="flex items-center gap-2 text-sm font-semibold px-5 py-1.5">
                <span>Get Started</span>
                <ArrowIcon />
              </HoverBorderGradient>
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="blue" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(59,130,246,0.15),rgba(0,0,0,0))]" />
        <div className="absolute inset-0 bg-dot-white/[0.05] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] mb-10"
          >
            <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" /></span>
            <span className="text-xs font-medium text-zinc-400">Powered by Gemma 4 &amp; RAG Pipeline</span>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[1.05]"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-zinc-400">
              Turn meetings into
            </span>
            <br />
            <span className="inline-flex items-center">
              <FlipWords words={flipWords} className="text-blue-500" duration={2500} />
            </span>
          </motion.h1>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
            <TextGenerateEffect words="Upload any transcript. Our AI extracts executive summaries, action items, and key decisions — then lets you search everything with grounded, cited answers." className="max-w-2xl mx-auto mt-8 !text-base md:!text-lg !text-zinc-400 !font-normal !leading-relaxed" />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mt-12"
          >
            <Link href="/sign-up" className="group relative inline-flex items-center justify-center gap-2.5 h-14 px-10 text-base font-semibold bg-white text-black rounded-full hover:bg-zinc-100 transition-all shadow-[0_0_40px_rgba(255,255,255,0.12)] hover:shadow-[0_0_60px_rgba(255,255,255,0.2)]">
              Start Free
              <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </Link>
            <Link href="#how-it-works" className="inline-flex items-center justify-center gap-2.5 h-14 px-10 text-base font-semibold border border-white/10 text-zinc-300 rounded-full hover:bg-white/5 hover:border-white/20 transition-all backdrop-blur-sm">
              <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
              See How It Works
            </Link>
          </motion.div>

          {/* Stats row */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }}
            className="flex justify-center gap-12 md:gap-20 mt-20 pt-10 border-t border-white/5"
          >
            {[["10K+", "Meetings Processed"], ["98%", "Accuracy Rate"], ["< 30s", "Processing Time"]].map(([val, label]) => (
              <div key={label} className="text-center">
                <div className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-500">{val}</div>
                <div className="text-[11px] font-medium text-zinc-600 uppercase tracking-widest mt-1">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Features Bento ── */}
      <section id="features" className="relative py-32 bg-zinc-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.05),transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-20">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-blue-500 mb-4">Capabilities</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-400">
              Everything you need to master<br />your meetings.
            </h2>
          </motion.div>
          <BentoGrid className="md:auto-rows-[22rem]">
            {features.map((f, i) => (
              <BentoGridItem key={i} title={f.title} description={f.description} header={f.header} icon={f.icon}
                className={cn(f.className, "border-white/[0.06] bg-zinc-900/40 backdrop-blur-sm hover:border-blue-500/20 hover:bg-zinc-900/70 transition-all duration-500 rounded-2xl")} />
            ))}
          </BentoGrid>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-32 bg-black relative">
        <div className="absolute inset-0 bg-dot-white/[0.03] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]" />
        <div className="max-w-5xl mx-auto px-6 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-20">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-blue-500 mb-4">Workflow</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-400">
              Three steps to clarity.
            </h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((s, i) => (
              <motion.div key={s.step} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                className="group relative rounded-2xl border border-white/[0.06] bg-zinc-900/30 p-8 hover:border-blue-500/20 hover:bg-zinc-900/60 transition-all duration-500"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-[40px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <span className="text-5xl font-black text-zinc-800 group-hover:text-blue-500/20 transition-colors">{s.step}</span>
                <h3 className="text-xl font-bold text-white mt-4 mb-2">{s.title}</h3>
                <p className="text-sm text-zinc-500 leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── App Preview ── */}
      <section className="py-24 bg-zinc-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,rgba(59,130,246,0.08),transparent_60%)]" />
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
            <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/50 backdrop-blur-xl overflow-hidden shadow-2xl shadow-blue-500/5">
              <div className="h-10 border-b border-white/5 flex items-center px-4 gap-2 bg-zinc-900/80">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/60" /><div className="w-3 h-3 rounded-full bg-yellow-500/60" /><div className="w-3 h-3 rounded-full bg-green-500/60" />
                </div>
                <div className="flex-1 flex justify-center"><div className="h-5 w-48 bg-white/5 rounded-md" /></div>
              </div>
              <div className="p-8 md:p-12 grid md:grid-cols-5 gap-8">
                <div className="md:col-span-3 space-y-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="h-8 w-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 text-sm">⚡</div>
                    <div className="h-6 w-48 bg-white/10 rounded-md" />
                    <div className="ml-auto px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-[10px] text-green-400 font-bold uppercase tracking-wider">Ready</div>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/5 p-5 space-y-3">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-blue-400 mb-3">Executive Summary</div>
                    <div className="space-y-2">{[85, 100, 70, 90].map((w, i) => <div key={i} className="h-3 rounded bg-white/5" style={{ width: `${w}%` }} />)}</div>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/5 p-5 space-y-3">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-purple-400 mb-3">Action Items</div>
                    {[1, 2, 3].map(i => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-md border border-blue-500/30 bg-blue-500/10 flex items-center justify-center text-blue-400 text-[10px]">✓</div>
                        <div className="h-3 flex-1 rounded bg-white/5" />
                        <div className="h-5 w-16 rounded-full bg-zinc-800" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-2 rounded-xl bg-gradient-to-b from-white/[0.04] to-white/[0.01] border border-white/5 p-5">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 mb-4">Ask Anything</div>
                  <div className="rounded-lg bg-black/40 border border-white/10 p-3 mb-4">
                    <div className="text-xs text-zinc-500 italic">&quot;What deadlines were discussed?&quot;</div>
                  </div>
                  <div className="rounded-lg bg-blue-500/5 border border-blue-500/10 p-3 space-y-2">
                    <div className="text-[9px] uppercase tracking-widest text-blue-400 font-bold">Grounded Answer</div>
                    <div className="space-y-1.5">{[100, 85, 60].map((w, i) => <div key={i} className="h-2.5 rounded bg-white/5" style={{ width: `${w}%` }} />)}</div>
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="text-[9px] uppercase tracking-widest text-zinc-600 font-bold">Citations</div>
                    {[1, 2].map(i => <div key={i} className="h-8 rounded-md bg-white/[0.02] border border-white/5" />)}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section id="testimonials" className="py-32 bg-black">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-blue-500 mb-4">Testimonials</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-400">Loved by modern teams.</h2>
          </div>
        </div>
        <InfiniteMovingCards items={testimonials} direction="right" speed="slow" />
      </section>

      {/* ── CTA ── */}
      <section className="py-32 relative overflow-hidden bg-zinc-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.12),transparent_70%)]" />
        <div className="absolute inset-0 bg-dot-white/[0.03]" />
        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="space-y-8">
            <h2 className="text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-400">
              Ready to reclaim<br />your focus?
            </h2>
            <p className="text-lg text-zinc-500 max-w-xl mx-auto">Join thousands of professionals who use MeetingIntel to turn every conversation into structured, searchable intelligence.</p>
            <div className="pt-4">
              <Link href="/sign-up" className="inline-flex items-center justify-center gap-2.5 h-16 px-14 text-lg font-semibold bg-white text-black rounded-full hover:bg-zinc-100 transition-all shadow-[0_0_60px_rgba(255,255,255,0.15)] hover:shadow-[0_0_80px_rgba(255,255,255,0.25)]">
                Start for Free
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 bg-black py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-2 space-y-4">
              <Logo />
              <p className="text-sm text-zinc-600 max-w-sm leading-relaxed">The world&apos;s most advanced meeting intelligence platform. Built for the future of work.</p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-5">Product</h4>
              <ul className="space-y-3 text-sm text-zinc-600">
                <li><Link href="#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="#how-it-works" className="hover:text-white transition-colors">How it Works</Link></li>
                <li><Link href="/security" className="hover:text-white transition-colors">Security</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-5">Company</h4>
              <ul className="space-y-3 text-sm text-zinc-600">
                <li><Link href="#" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Privacy</Link></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-8 border-t border-white/5 text-xs text-zinc-700">
            <p>&copy; 2026 Meeting Intelligence Platform Inc. All rights reserved.</p>
            <div className="flex gap-6">
              <Link href="#" className="hover:text-white transition-colors">Twitter</Link>
              <Link href="#" className="hover:text-white transition-colors">LinkedIn</Link>
              <Link href="#" className="hover:text-white transition-colors">GitHub</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ── Icon Components ── */
function ArrowIcon() {
  return <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>;
}
function DocumentIcon() {
  return <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg></div>;
}
function ChecklistIcon() {
  return <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg></div>;
}
function SearchIcon() {
  return <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg></div>;
}
function DashboardIcon() {
  return <div className="w-10 h-10 rounded-lg bg-orange-500/10 text-orange-400 flex items-center justify-center"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg></div>;
}
function FeatureHeaderSkeleton({ gradient }: { gradient: string }) {
  return (
    <div className={cn("flex flex-1 w-full min-h-[8rem] rounded-xl bg-gradient-to-br", gradient, "border border-white/[0.04] relative overflow-hidden")}>
      <div className="absolute inset-0 bg-dot-white/[0.05]" />
      <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-zinc-900/80 to-transparent" />
    </div>
  );
}
