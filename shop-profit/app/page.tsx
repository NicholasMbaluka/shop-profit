import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-between px-6 py-10">
      <div>
        <div className="mb-2 text-3xl">📦</div>
        <h1 className="text-3xl font-extrabold leading-tight text-gray-900">
          Know your <span className="text-brand-600">real profit</span> every day.
        </h1>
        <p className="mt-3 text-gray-500">
          The simplest way for small shops to track stock, sales and missing inventory —
          no product lists, no spreadsheets. Just numbers.
        </p>

        <ul className="mt-8 space-y-3">
          {[
            "Log a sale in 2 taps",
            "Restock instantly",
            "Catch theft & shortages with the Stock Check",
            "See today's profit at a glance",
          ].map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
              <span className="text-brand-600">✓</span> {f}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10 space-y-3">
        <Link
          href="/signup"
          className="block w-full rounded-2xl bg-brand-600 py-4 text-center text-lg font-semibold text-white"
        >
          Get Started Free
        </Link>
        <Link
          href="/login"
          className="block w-full rounded-2xl bg-gray-100 py-4 text-center text-lg font-semibold text-gray-800"
        >
          Log In
        </Link>
        <Link href="/pricing" className="block text-center text-sm text-gray-400 underline">
          See pricing
        </Link>
      </div>
    </main>
  );
}
