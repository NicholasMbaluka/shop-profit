import Link from "next/link";
import { getShopContext } from "@/lib/get-shop";
import { formatMoney } from "@/lib/formulas";
import { Card, KpiCard } from "@/components/ui";
import BottomNav from "@/components/BottomNav";

export default async function ReportsPage() {
  const { supabase, shop } = await getShopContext();

  const { data: transactions } = await supabase
    .from("transactions")
    .select("*")
    .eq("shop_id", shop.id)
    .order("created_at", { ascending: false })
    .limit(100);

  const tx = transactions || [];
  const sales = tx.filter((t) => t.type === "SALE");
  const restocks = tx.filter((t) => t.type === "RESTOCK");
  const checks = tx.filter((t) => t.type === "CALC");

  const totalProfit = sales.reduce((s, t) => s + Number(t.profit || 0), 0);
  const totalUnitsSold = sales.reduce((s, t) => s + Number(t.quantity || 0), 0);
  const totalUnitsRestocked = restocks.reduce((s, t) => s + Number(t.quantity || 0), 0);
  const totalLoss = checks.reduce((s, t) => s + Number(t.loss || 0), 0);

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-28 pt-8">
      <Link href="/dashboard" className="text-sm text-gray-400">
        ← Back
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-gray-900">📊 Reports</h1>
      <p className="mt-1 text-sm text-gray-500">Last 100 transactions for {shop.name}.</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <KpiCard label="Total profit" value={formatMoney(totalProfit)} tone="good" />
        <KpiCard label="Units sold" value={`${totalUnitsSold}`} />
        <KpiCard label="Units restocked" value={`${totalUnitsRestocked}`} />
        <KpiCard label="Total stock loss" value={formatMoney(totalLoss)} tone={totalLoss > 0 ? "bad" : "default"} />
      </div>

      <h2 className="mt-8 mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
        Transaction history
      </h2>
      <div className="space-y-2">
        {tx.length === 0 && (
          <Card>
            <p className="text-sm text-gray-400">No transactions yet.</p>
          </Card>
        )}
        {tx.map((t) => (
          <Card key={t.id} className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-800">
                {t.type === "SALE" ? "🛒 Sale" : t.type === "RESTOCK" ? "📦 Restock" : "🧮 Stock check"}
              </p>
              <p className="text-xs text-gray-400">{new Date(t.created_at).toLocaleString()}</p>
            </div>
            <div className="text-right text-sm">
              {t.type === "SALE" && (
                <>
                  <p className="font-semibold text-gray-800">-{t.quantity}</p>
                  <p className="text-xs text-brand-600">{formatMoney(Number(t.profit || 0))}</p>
                </>
              )}
              {t.type === "RESTOCK" && <p className="font-semibold text-gray-800">+{t.quantity}</p>}
              {t.type === "CALC" && (
                <>
                  <p className={`font-semibold ${Number(t.difference) < 0 ? "text-red-600" : "text-gray-800"}`}>
                    {Number(t.difference) >= 0 ? "+" : ""}
                    {t.difference} diff
                  </p>
                  <p className="text-xs text-gray-400">{Number(t.accuracy).toFixed(1)}% accurate</p>
                </>
              )}
            </div>
          </Card>
        ))}
      </div>

      <BottomNav />
    </main>
  );
}
