"use client";

import { useRouter } from "next/navigation";
import { FormEvent } from "react";

export default function SignInPage() {
  const router = useRouter();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Since auth is static, redirect directly to dashboard/upload
    router.push("/dashboard");
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Sign in to your account</h2>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <input type="email" placeholder="Email" className="w-full px-3 py-2 border border-input rounded-md" required />
        <input type="password" placeholder="Password" className="w-full px-3 py-2 border border-input rounded-md" required />
        <button type="submit" className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md font-semibold hover:bg-primary/90 transition-colors">
          Sign in
        </button>
      </form>
      <p className="text-sm text-center text-muted-foreground">
        Don't have an account? <a href="/sign-up" className="text-primary hover:underline">Sign up</a>
      </p>
    </div>
  );
}
