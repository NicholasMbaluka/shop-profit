import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { calcAccuracy, calcDifference, calcLoss } from "@/lib/formulas";

export async function POST(req: Request) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { physicalCount } = await req.json();
  const physical = Number(physicalCount);

  if (physicalCount === undefined || physicalCount === null || physicalCount === "" || physical < 0) {
    return NextResponse.json({ error: "Enter a valid physical stock count" }, { status: 400 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("shop_id")
    .eq("id", user.id)
    .single();
  if (!profile) return NextResponse.json({ error: "Shop not found" }, { status: 404 });

  const { data: inventory } = await supabase
    .from("inventory")
    .select("*")
    .eq("shop_id", profile.shop_id)
    .single();
  if (!inventory) return NextResponse.json({ error: "Inventory not found" }, { status: 404 });

  // Expected stock = system's running total (stock + restock - sales), already
  // maintained live in inventory.stock_quantity.
  const expected = Number(inventory.stock_quantity);
  const difference = calcDifference(physical, expected);
  const accuracy = calcAccuracy(physical, expected);
  const loss = calcLoss(difference, Number(inventory.buy_price));

  // Reconcile system stock to match the physical count.
  const { error: updateError } = await supabase
    .from("inventory")
    .update({ stock_quantity: physical, updated_at: new Date().toISOString() })
    .eq("shop_id", profile.shop_id);
  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 });

  const { error: txError } = await supabase.from("transactions").insert({
    shop_id: profile.shop_id,
    type: "CALC",
    quantity: 0,
    physical_count: physical,
    expected_stock: expected,
    difference,
    accuracy,
    loss,
  });
  if (txError) return NextResponse.json({ error: txError.message }, { status: 500 });

  return NextResponse.json({ success: true, expected, physical, difference, accuracy, loss });
}
