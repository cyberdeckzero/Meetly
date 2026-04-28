"use client";

import { useRouter } from "next/navigation";
import { FormEvent } from "react";

export default function SignUpPage() {
  const router = useRouter();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Since auth is static, redirect directly to dashboard/upload
    router.push("/dashboard");
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Create your account</h2>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <input type="text" placeholder="Full name" className="w-full px-3 py-2 border border-input rounded-md" required />
        <input type="email" placeholder="Email" className="w-full px-3 py-2 border border-input rounded-md" required />
        <input type="password" placeholder="Password" className="w-full px-3 py-2 border border-input rounded-md" required />
        <button type="submit" className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md font-semibold hover:bg-primary/90 transition-colors">
          Create account
        </button>
      </form>
      <p className="text-sm text-center text-muted-foreground">
        Already have an account? <a href="/sign-in" className="text-primary hover:underline">Sign in</a>
      </p>
    </div>
  );
}
