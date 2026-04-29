"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <button
      aria-label="Sign out"
      className="px-3 py-2 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
      type="button"
      onClick={handleSignOut}
    >
      Sign out
    </button>
  );
}
