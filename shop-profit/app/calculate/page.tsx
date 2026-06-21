"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BigButton, NumberField, Card } from "@/components/ui";
import BottomNav from "@/components/BottomNav";
import { formatMoney } from "@/lib/formulas";

type CalcResult = {
  expected: number;
  physical: number;
  difference: number;
  accuracy: number;
  loss: number;
};

export default function CalculatePage() {
  const router = useRouter();
  const [physicalCount, setPhysicalCount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CalcResult | null>(null);

  async function handleCalculate() {
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ physicalCount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const isShortage = result && result.difference < 0;
  const isExtra = result && result.difference > 0;
  const isMatch = result && result.difference === 0;

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-28 pt-8">
      <Link href="/dashboard" className="text-sm text-gray-400">
        ← Back
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-gray-900">🧮 Stock Check</h1>
      <p className="mt-1 text-sm text-gray-500">
        Count what's physically on your shelf and compare it to what the system expects.
      </p>

      <div className="mt-6 space-y-4">
        <NumberField
          label="Physical stock count"
          value={physicalCount}
          onChange={setPhysicalCount}
          placeholder="Count it now and enter here"
        />

        {error && (
          <Card className="border-red-200 bg-red-50">
            <p className="text-sm font-medium text-red-700">{error}</p>
          </Card>
        )}

        <BigButton onClick={handleCalculate} disabled={loading || !physicalCount} variant="primary">
          {loading ? "Calculating..." : "Run Stock Check"}
        </BigButton>

        {result && (
          <div className="space-y-3">
            <Card
              className={
                isMatch
                  ? "border-brand-200 bg-brand-50"
                  : isShortage
                  ? "border-red-200 bg-red-50"
                  : "border-amber-200 bg-amber-50"
              }
            >
              <p className="text-sm font-semibold text-gray-800">
                {isMatch && "✅ Perfect match! No stock discrepancy."}
                {isShortage && "⚠️ Stock shortage detected"}
                {isExtra && "ℹ️ More stock than expected"}
              </p>
            </Card>

            <div className="grid grid-cols-2 gap-3">
              <Card>
                <p className="text-xs uppercase text-gray-400">Expected stock</p>
                <p className="mt-1 text-xl font-bold text-gray-900">{result.expected}</p>
              </Card>
              <Card>
                <p className="text-xs uppercase text-gray-400">Physical count</p>
                <p className="mt-1 text-xl font-bold text-gray-900">{result.physical}</p>
              </Card>
              <Card>
                <p className="text-xs uppercase text-gray-400">Difference</p>
                <p className={`mt-1 text-xl font-bold ${isShortage ? "text-red-600" : isExtra ? "text-amber-600" : "text-brand-600"}`}>
                  {result.difference >= 0 ? "+" : ""}
                  {result.difference}
                </p>
              </Card>
              <Card>
                <p className="text-xs uppercase text-gray-400">Accuracy</p>
                <p className="mt-1 text-xl font-bold text-gray-900">{result.accuracy.toFixed(1)}%</p>
              </Card>
            </div>

            <Card className={isShortage ? "border-red-200 bg-red-50" : ""}>
              <p className="text-xs uppercase text-gray-400">Estimated loss</p>
              <p className={`mt-1 text-2xl font-bold ${isShortage ? "text-red-600" : "text-gray-900"}`}>
                {formatMoney(result.loss)}
              </p>
              {isShortage && (
                <p className="mt-1 text-xs text-red-600">
                  This may indicate theft, spoilage, or recording errors. Investigate recent sales and restocks.
                </p>
              )}
            </Card>

            <p className="text-center text-xs text-gray-400">
              System stock has been updated to match your physical count.
            </p>
          </div>
        )}
      </div>

      <BottomNav />
    </main>
  );
}
