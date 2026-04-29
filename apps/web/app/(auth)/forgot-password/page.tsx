"use client";

import Link from "next/link";
import { Button } from "@repo/ui";

export default function ForgotPasswordPage() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-center">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-white tracking-tight">Reset password</h2>
        <p className="text-zinc-500 text-sm">Enter your email and we&apos;ll send you a link.</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2 text-left">
          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-1">Email Address</label>
          <input 
            type="email" 
            placeholder="name@company.com" 
            className="w-full h-12 px-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all" 
            required 
          />
        </div>
        <Button className="w-full h-12 bg-white text-black hover:bg-zinc-200">Send Reset Link</Button>
      </div>

      <p className="text-sm text-zinc-500">
        Remember your password? <Link href="/sign-in" className="text-blue-500 font-bold hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
