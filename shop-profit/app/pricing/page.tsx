import Link from "next/link";

const plans = [
  {
    name: "Starter",
    price: "$3",
    desc: "For a single small shop just getting started.",
    features: ["1 shop", "Unlimited sales & restock logs", "Daily stock check", "Basic reports"],
  },
  {
    name: "Pro",
    price: "$7",
    desc: "For growing shops that want sharper insight.",
    features: ["Everything in Starter", "Full transaction history", "Loss & shortage alerts", "Priority support"],
    highlight: true,
  },
  {
    name: "Business",
    price: "$15",
    desc: "For shop owners running multiple locations.",
    features: ["Everything in Pro", "Multiple shops (coming soon)", "Export reports", "Dedicated support"],
  },
];

export default function PricingPage() {
  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-16 pt-10">
      <Link href="/" className="text-sm text-gray-400">
        ← Back
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-gray-900">Simple, affordable pricing</h1>
      <p className="mt-1 text-sm text-gray-500">
        Built for small shops in Africa. No hidden fees, cancel anytime.
      </p>

      <div className="mt-6 space-y-4">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-2xl border p-5 ${
              plan.highlight ? "border-brand-500 bg-brand-50" : "border-gray-100 bg-white"
            }`}
          >
            {plan.highlight && (
              <span className="mb-2 inline-block rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                Most popular
              </span>
            )}
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-bold text-gray-900">{plan.name}</h2>
              <p className="text-2xl font-extrabold text-gray-900">
                {plan.price}
                <span className="text-sm font-medium text-gray-400">/mo</span>
              </p>
            </div>
            <p className="mt-1 text-sm text-gray-500">{plan.desc}</p>
            <ul className="mt-4 space-y-2">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                  <span className="text-brand-600">✓</span> {f}
                </li>
              ))}
            </ul>
            <Link
              href="/signup"
              className={`mt-5 block w-full rounded-xl py-3 text-center text-sm font-semibold ${
                plan.highlight ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-800"
              }`}
            >
              Choose {plan.name}
            </Link>
          </div>
        ))}
      </div>

      <p className="mt-6 text-center text-xs text-gray-400">
        Payment integration coming soon — start free during early access.
      </p>
    </main>
  );
}
