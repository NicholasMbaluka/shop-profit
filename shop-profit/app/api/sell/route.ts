import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { calcProfit } from "@/lib/formulas";

export async function POST(req: Request) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { quantity } = await req.json();
  const qty = Number(quantity);

  if (!qty || qty <= 0) {
    return NextResponse.json({ error: "Quantity must be greater than 0" }, { status: 400 });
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

  if (qty > Number(inventory.stock_quantity)) {
    return NextResponse.json(
      { error: `Not enough stock. Only ${inventory.stock_quantity} units available.` },
      { status: 400 }
    );
  }

  const newStock = Number(inventory.stock_quantity) - qty;
  const profit = calcProfit(Number(inventory.sell_price), Number(inventory.buy_price), qty);

  const { error: updateError } = await supabase
    .from("inventory")
    .update({ stock_quantity: newStock, updated_at: new Date().toISOString() })
    .eq("shop_id", profile.shop_id);
  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 });

  const { error: txError } = await supabase.from("transactions").insert({
    shop_id: profile.shop_id,
    type: "SALE",
    quantity: qty,
    buy_price: inventory.buy_price,
    sell_price: inventory.sell_price,
    profit,
  });
  if (txError) return NextResponse.json({ error: txError.message }, { status: 500 });

  return NextResponse.json({ success: true, newStock, profit });
}
