import Link from "next/link";
import { getShopContext } from "@/lib/get-shop";
import { formatMoney } from "@/lib/formulas";
import { KpiCard, Card } from "@/components/ui";
import BottomNav from "@/components/BottomNav";
import SignOutButton from "@/components/SignOutButton";

export default async function DashboardPage() {
  const { supabase, shop, inventory } = await getShopContext();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const { data: todaysTx } = await supabase
    .from("transactions")
    .select("*")
    .eq("shop_id", shop.id)
    .gte("created_at", startOfToday.toISOString())
    .order("created_at", { ascending: false });

  const { data: recentTx } = await supabase
    .from("transactions")
    .select("*")
    .eq("shop_id", shop.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const sales = (todaysTx || []).filter((t) => t.type === "SALE");
  const salesToday = sales.reduce((sum, t) => sum + Number(t.quantity), 0);
  const profitToday = sales.reduce((sum, t) => sum + Number(t.profit || 0), 0);

  const lastCalc = (todaysTx || []).find((t) => t.type === "CALC");
  const mismatchAlert = lastCalc && Number(lastCalc.difference) !== 0;

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pb-28 pt-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-400">Welcome back</p>
          <h1 className="text-xl font-bold text-gray-900">{shop.name}</h1>
        </div>
        <SignOutButton />
      </div>

      {mismatchAlert && (
        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-700">⚠️ Stock mismatch detected</p>
          <p className="mt-0.5 text-xs text-red-600">
            Today's stock check found a difference of {lastCalc.difference}{" "}
            units (estimated loss: {formatMoney(Number(lastCalc.loss || 0))}).
          </p>
        </div>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3">
        <KpiCard label="Current stock" value={`${inventory?.stock_quantity ?? 0}`} sub="units in shop" />
        <KpiCard
          label="Profit today"
          value={formatMoney(profitToday)}
          tone={profitToday >= 0 ? "good" : "bad"}
        />
        <KpiCard label="Sales today" value={`${salesToday}`} sub="units sold" />
        <KpiCard
          label="Buy / Sell price"
          value={`${formatMoney(Number(inventory?.buy_price ?? 0))}`}
          sub={`sells at ${formatMoney(Number(inventory?.sell_price ?? 0))}`}
        />
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <Link href="/sell" className="rounded-2xl bg-brand-600 py-4 text-center text-sm font-semibold text-white">
          🛒 Sell
        </Link>
        <Link href="/restock" className="rounded-2xl bg-gray-900 py-4 text-center text-sm font-semibold text-white">
          📦 Restock
        </Link>
        <Link href="/calculate" className="rounded-2xl bg-amber-500 py-4 text-center text-sm font-semibold text-white">
          🧮 Check
        </Link>
      </div>

      <h2 className="mt-8 mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
        Recent activity
      </h2>
      <div className="space-y-2">
        {(recentTx || []).length === 0 && (
          <Card>
            <p className="text-sm text-gray-400">No activity yet. Make your first sale or restock!</p>
          </Card>
        )}
        {(recentTx || []).map((tx) => (
          <Card key={tx.id} className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-800">
                {tx.type === "SALE" ? "🛒 Sale" : tx.type === "RESTOCK" ? "📦 Restock" : "🧮 Stock check"}
              </p>
              <p className="text-xs text-gray-400">
                {new Date(tx.created_at).toLocaleString()}
              </p>
            </div>
            <div className="text-right">
              {tx.type === "SALE" && (
                <>
                  <p className="text-sm font-semibold text-gray-800">-{tx.quantity} units</p>
                  <p className="text-xs text-brand-600">{formatMoney(Number(tx.profit || 0))} profit</p>
                </>
              )}
              {tx.type === "RESTOCK" && (
                <p className="text-sm font-semibold text-gray-800">+{tx.quantity} units</p>
              )}
              {tx.type === "CALC" && (
                <p className={`text-sm font-semibold ${Number(tx.difference) === 0 ? "text-brand-600" : "text-red-600"}`}>
                  {Number(tx.difference) >= 0 ? "+" : ""}
                  {tx.difference} diff
                </p>
              )}
            </div>
          </Card>
        ))}
      </div>

      <BottomNav />
    </main>
  );
}
