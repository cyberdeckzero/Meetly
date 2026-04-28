export default function PricingPage() {
  return (
    <div className="space-y-12 py-16">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-center mb-4">Simple, Transparent Pricing</h1>
        <p className="text-center text-muted-foreground mb-12">Choose the plan that fits your needs</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Free Plan */}
          <div className="border border-border rounded-lg p-8 space-y-4">
            <h3 className="text-xl font-semibold">Free</h3>
            <div className="text-3xl font-bold">$0</div>
            <p className="text-sm text-muted-foreground">Perfect for getting started</p>
            <button className="w-full px-4 py-2 border border-input rounded-lg hover:bg-muted">
              Get Started
            </button>
            <ul className="space-y-2 text-sm">
              <li className="flex gap-2">✓ 5 meetings per month</li>
              <li className="flex gap-2">✓ Basic summaries</li>
              <li className="flex gap-2">✗ Action items</li>
            </ul>
          </div>

          {/* Pro Plan */}
          <div className="border border-primary rounded-lg p-8 space-y-4 ring-2 ring-primary/20">
            <div className="text-xs font-semibold bg-primary/10 text-primary inline-block px-2 py-1 rounded">
              Popular
            </div>
            <h3 className="text-xl font-semibold">Pro</h3>
            <div className="text-3xl font-bold">$29</div>
            <p className="text-sm text-muted-foreground">For power users</p>
            <button className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">
              Start Free Trial
            </button>
            <ul className="space-y-2 text-sm">
              <li className="flex gap-2">✓ Unlimited meetings</li>
              <li className="flex gap-2">✓ Advanced summaries</li>
              <li className="flex gap-2">✓ Action items with tracking</li>
            </ul>
          </div>

          {/* Team Plan */}
          <div className="border border-border rounded-lg p-8 space-y-4">
            <h3 className="text-xl font-semibold">Team</h3>
            <div className="text-3xl font-bold">$99</div>
            <p className="text-sm text-muted-foreground">For teams and enterprises</p>
            <button className="w-full px-4 py-2 border border-input rounded-lg hover:bg-muted">
              Contact Sales
            </button>
            <ul className="space-y-2 text-sm">
              <li className="flex gap-2">✓ Everything in Pro</li>
              <li className="flex gap-2">✓ Team collaboration</li>
              <li className="flex gap-2">✓ API access</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
