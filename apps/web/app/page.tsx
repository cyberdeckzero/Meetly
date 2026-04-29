"use client";

import { Logo } from "@/components/shared/logo";
import Link from "next/link";
import { Button } from "@repo/ui";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { TypewriterEffect } from "@/components/ui/typewriter-effect";

export default function HomePage() {
  const words = [
    { text: "Turn" },
    { text: "your" },
    { text: "meetings" },
    { text: "into" },
    { text: "actionable", className: "text-blue-500" },
    { text: "intelligence.", className: "text-purple-500" },
  ];

  return (
    <div className="min-h-screen bg-black text-white selection:bg-primary/30 relative">
      <BackgroundBeams className="opacity-40" />
      
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-zinc-950/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Logo />
          
          <div className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-colors">Features</Link>
            <Link href="#how-it-works" className="text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-colors">How it Works</Link>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/sign-in" className="text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-colors">Sign In</Link>
            <Link href="/sign-up" className="inline-flex items-center justify-center bg-white text-black hover:bg-zinc-200 rounded-full px-6 font-bold text-xs h-9 transition-colors">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-48 pb-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-zinc-400 animate-in fade-in slide-in-from-top-4 duration-1000">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              Now powered by Gemma 4 & RAG
            </div>
            
            <TypewriterEffect 
              words={words} 
              className="text-5xl md:text-7xl font-bold tracking-tighter leading-[1.1] text-center"
              cursorClassName="bg-blue-500"
            />

            <p className="text-xl md:text-2xl text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-500">
              Upload any transcript and let our AI extract summaries, action items, and key decisions in seconds. Grounded answers, instantly.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8 animate-in fade-in zoom-in-95 duration-1000 delay-700">
              <Link href="/sign-up" className="h-14 px-10 text-lg bg-white text-black hover:bg-zinc-200 rounded-full inline-flex items-center justify-center gap-2 group transition-colors shadow-2xl shadow-white/10">
                Get Started Free
                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Button size="lg" variant="outline" className="h-14 px-10 text-lg border-white/10 hover:bg-white/5 rounded-full text-white backdrop-blur-sm">
                <Link href="#features">Watch Demo</Link>
              </Button>
            </div>
          </div>

          {/* Abstract App Preview */}
          <div className="mt-24 relative max-w-5xl mx-auto">
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-20" />
            <div className="rounded-2xl border border-white/10 bg-zinc-900/50 backdrop-blur-3xl overflow-hidden shadow-2xl shadow-blue-500/10">
              <div className="h-8 border-b border-white/5 flex items-center px-4 gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
                <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
                <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
              </div>
              <div className="p-8 md:p-12 space-y-8">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <div className="h-8 w-64 bg-white/5 rounded-md animate-pulse" />
                    <div className="h-4 w-40 bg-white/5 rounded-md animate-pulse" />
                  </div>
                  <div className="h-10 w-32 bg-blue-500/20 border border-blue-500/30 rounded-full" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div className="h-40 bg-white/5 rounded-xl border border-white/10 p-4 space-y-3">
                      <div className="h-4 w-3/4 bg-white/10 rounded" />
                      <div className="h-4 w-full bg-white/5 rounded" />
                      <div className="h-4 w-5/6 bg-white/5 rounded" />
                    </div>
                    <div className="h-40 bg-white/5 rounded-xl border border-white/10 p-4 space-y-3">
                      <div className="h-4 w-1/2 bg-white/10 rounded" />
                      <div className="h-4 w-full bg-white/5 rounded" />
                      <div className="h-4 w-2/3 bg-white/5 rounded" />
                    </div>
                  </div>
                  <div className="h-full min-h-[300px] bg-gradient-to-br from-zinc-800/50 to-zinc-900/50 rounded-xl border border-white/10 p-6">
                    <div className="h-4 w-32 bg-white/10 rounded mb-6" />
                    <div className="space-y-4">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className="flex gap-3">
                          <div className="w-5 h-5 rounded border border-white/20 flex-shrink-0" />
                          <div className="h-4 w-full bg-white/5 rounded" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 relative bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-20">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight">Everything you need to <br />stay on top of meetings.</h2>
            <p className="text-zinc-500 text-lg max-w-2xl mx-auto">Powerful features designed to save you hours of manual review.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: "Smart Summaries",
                desc: "Get concise executive summaries that capture the essence of every conversation.",
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                )
              },
              {
                title: "Action Item Extraction",
                desc: "Automatically detect tasks, owners, and deadlines so nothing falls through the cracks.",
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                )
              },
              {
                title: "Semantic Search & RAG",
                desc: "Ask any question about your meetings and get answers grounded in the actual transcript.",
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                )
              }
            ].map((feature, i) => (
              <div key={i} className="group p-8 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10 transition-all duration-300">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-zinc-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="py-20 border-t border-white/5 bg-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm font-medium text-zinc-500 uppercase tracking-widest mb-10">Trusted by modern teams</p>
          <div className="flex flex-wrap justify-center gap-x-16 gap-y-8 opacity-30 grayscale hover:grayscale-0 transition-all">
            {['Microsoft', 'OpenAI', 'Slack', 'Zoom', 'Stripe'].map(brand => (
              <span key={brand} className="text-2xl font-bold tracking-tighter">{brand}</span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-600/10 blur-[150px] rounded-full -translate-y-1/2" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight">Ready to reclaim your <br />focus?</h2>
            <p className="text-xl text-zinc-400">Join thousands of professionals who use MeetingIntel to stay ahead.</p>
            <div className="pt-8">
              <Button size="lg" className="h-16 px-12 text-xl bg-white text-black hover:bg-zinc-200 rounded-full">
                <Link href="/sign-up">Start for Free</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2 space-y-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="text-xl font-bold tracking-tight">MeetingIntel</span>
              </div>
              <p className="text-zinc-500 max-w-sm">The world&apos;s most advanced meeting intelligence platform. Built for the future of work.</p>
            </div>
            <div>
              <h4 className="font-bold mb-6">Product</h4>
              <ul className="space-y-4 text-sm text-zinc-500">
                <li><Link href="#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="/security" className="hover:text-white transition-colors">Security</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6">Company</h4>
              <ul className="space-y-4 text-sm text-zinc-500">
                <li><Link href="#" className="hover:text-white transition-colors">About</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Privacy</Link></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-zinc-600">
            <p>&copy; 2026 Meeting Intelligence Platform Inc. All rights reserved.</p>
            <div className="flex gap-8">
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
