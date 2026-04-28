export default function SignInPage() {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Sign in to your account</h2>
      <form className="space-y-4">
        <input type="email" placeholder="Email" className="w-full px-3 py-2 border border-input rounded-md" />
        <input type="password" placeholder="Password" className="w-full px-3 py-2 border border-input rounded-md" />
        <button type="submit" className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md font-semibold">
          Sign in
        </button>
      </form>
      <p className="text-sm text-center text-muted-foreground">
        Don't have an account? <a href="/sign-up" className="text-primary hover:underline">Sign up</a>
      </p>
    </div>
  );
}
