"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BigButton, NumberField, Card } from "@/components/ui";
import BottomNav from "@/components/BottomNav";

export default function RestockPage() {
  const router = useRouter();
  const [quantity, setQuantity] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [sellPrice, setSellPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<number | null>(null);

  async function handleRestock() {
    setError("");
    setSuccess(null);
    setLoading(true);
    try {
      const res = await fetch("/api/restock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity, buyPrice, sellPrice }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSuccess(data.newStock);
      setQuantity("");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-28 pt-8">
      <Link href="/dashboard" className="text-sm text-gray-400">
        ← Back
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-gray-900">📦 Restock</h1>
      <p className="mt-1 text-sm text-gray-500">Add new stock. Update prices if they changed.</p>

      <div className="mt-6 space-y-4">
        <NumberField label="Quantity added" value={quantity} onChange={setQuantity} placeholder="e.g. 50" />
        <NumberField
          label="Buy price per unit (optional)"
          value={buyPrice}
          onChange={setBuyPrice}
          placeholder="Leave blank to keep current"
        />
        <NumberField
          label="Sell price per unit (optional)"
          value={sellPrice}
          onChange={setSellPrice}
          placeholder="Leave blank to keep current"
        />

        {error && (
          <Card className="border-red-200 bg-red-50">
            <p className="text-sm font-medium text-red-700">{error}</p>
          </Card>
        )}

        {success !== null && (
          <Card className="border-brand-100 bg-brand-50">
            <p className="text-sm font-semibold text-brand-700">✅ Restocked successfully</p>
            <p className="mt-1 text-sm text-gray-700">New stock level: {success} units</p>
          </Card>
        )}

        <BigButton onClick={handleRestock} disabled={loading || !quantity} variant="secondary">
          {loading ? "Updating..." : "Confirm Restock"}
        </BigButton>
      </div>

      <BottomNav />
    </main>
  );
}
