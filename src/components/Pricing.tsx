import { Check, Crown, Sparkles, Zap } from "lucide-react";

export default function Pricing() {
  const tiers = [
    {
      name: "Free",
      price: "$0",
      period: "forever",
      icon: Sparkles,
      features: ["3 daily credits", "Standard speed", "All 3 languages", "History (last 5)"],
      cta: "Current plan",
      popular: false,
    },
    {
      name: "Pro",
      price: "$9.99",
      period: "/month",
      icon: Zap,
      features: ["Unlimited credits", "Ultra-fast AI", "No ads", "Priority support"],
      cta: "Upgrade to Pro",
      popular: true,
    },
    {
      name: "Business",
      price: "$49",
      period: "/month",
      icon: Crown,
      features: ["Everything in Pro", "API access", "5 team accounts", "Custom prompts"],
      cta: "Get Business",
      popular: false,
    },
  ];

  return (
    <section id="pricing" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Simple, honest pricing</h2>
        <p className="mt-3 text-sm text-muted-foreground">
          Start free. Upgrade when you need more humanizing power.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {tiers.map((t) => {
          const Icon = t.icon;
          return (
            <div
              key={t.name}
              className={`group relative flex flex-col rounded-2xl border p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                t.popular
                  ? "border-accent bg-gradient-to-b from-accent/10 to-card"
                  : "border-border bg-card"
              }`}
            >
              {t.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-primary to-accent px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground shadow-md">
                  Most Popular
                </span>
              )}
              <div className="mb-4 flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    t.popular
                      ? "bg-gradient-to-br from-primary to-accent text-primary-foreground"
                      : "bg-secondary text-foreground"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold">{t.name}</h3>
              </div>
              <div className="mb-5 flex items-baseline gap-1">
                <span className="text-4xl font-bold tracking-tight">{t.price}</span>
                <span className="text-sm text-muted-foreground">{t.period}</span>
              </div>
              <ul className="mb-6 flex-1 space-y-2.5">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <button
                disabled={t.name === "Free"}
                onClick={() => alert(`Checkout for ${t.name} — coming soon`)}
                className={`w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${
                  t.popular
                    ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg hover:scale-[1.02] hover:shadow-2xl"
                    : "border border-border bg-background hover:bg-secondary hover:scale-[1.02]"
                }`}
              >
                {t.cta}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
