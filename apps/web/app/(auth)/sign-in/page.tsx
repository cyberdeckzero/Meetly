"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    const { error: signInError } = await authClient.signIn.email({
      email,
      password,
    });

    setIsSubmitting(false);

    if (signInError) {
      setError(signInError.message ?? "Unable to sign in.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-white tracking-tight">Welcome back</h2>
        <p className="text-zinc-500 text-sm">Enter your credentials to access your library.</p>
      </div>
      
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-1">Email Address</label>
          <input 
            name="email"
            type="email" 
            placeholder="name@company.com" 
            className="w-full h-12 px-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all" 
            required 
          />
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center px-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Password</label>
            <Link href="/forgot-password" virtual-link="true" className="text-[10px] font-bold uppercase tracking-widest text-blue-500 hover:text-blue-400">Forgot?</Link>
          </div>
          <input 
            name="password"
            type="password" 
            placeholder="••••••••" 
            className="w-full h-12 px-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all" 
            required 
          />
        </div>

        {error ? <p className="text-sm font-medium text-red-400">{error}</p> : null}

        <button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full h-12 bg-white text-black rounded-xl font-bold hover:bg-zinc-200 transition-all shadow-lg shadow-white/5 mt-4"
        >
          {isSubmitting ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="text-sm text-center text-zinc-500">
        New here? <Link href="/sign-up" className="text-blue-500 font-bold hover:underline">Create an account</Link>
      </p>
    </div>
  );
}
