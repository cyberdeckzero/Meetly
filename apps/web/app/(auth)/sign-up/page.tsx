"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function SignUpPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    const { error: signUpError } = await authClient.signUp.email({
      name,
      email,
      password,
    });

    setIsSubmitting(false);

    if (signUpError) {
      setError(signUpError.message ?? "Unable to create account.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-white tracking-tight">Create an account</h2>
        <p className="text-zinc-500 text-sm">Start your 14-day free trial today.</p>
      </div>
      
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-1">Full Name</label>
          <input 
            name="name"
            type="text" 
            placeholder="John Doe" 
            className="w-full h-12 px-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all" 
            required 
          />
        </div>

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
          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-1">Password</label>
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
          {isSubmitting ? "Creating account..." : "Get Started"}
        </button>
      </form>

      <p className="text-sm text-center text-zinc-500">
        Already have an account? <Link href="/sign-in" className="text-blue-500 font-bold hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
