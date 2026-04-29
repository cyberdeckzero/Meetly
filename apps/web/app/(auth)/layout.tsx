import { Logo } from "@/components/shared/logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/10 blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-md px-6 relative z-10">
        <div className="mb-10 text-center">
          <Logo className="justify-center" />
        </div>
        
        <div className="bg-zinc-900/50 backdrop-blur-3xl border border-white/5 rounded-3xl p-8 shadow-2xl shadow-blue-500/5">
          {children}
        </div>

        <p className="mt-8 text-center text-xs text-zinc-600">
          &copy; 2026 Meeting Intelligence Platform Inc. <br />
          All rights reserved. Secure, local-first intelligence.
        </p>
      </div>
    </div>
  );
}
