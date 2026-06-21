import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";

export async function POST(req: Request) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { quantity, buyPrice, sellPrice } = await req.json();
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

  const newStock = Number(inventory.stock_quantity) + qty;

  const updatePayload: Record<string, any> = {
    stock_quantity: newStock,
    updated_at: new Date().toISOString(),
  };
  if (buyPrice !== undefined && buyPrice !== null && buyPrice !== "") {
    updatePayload.buy_price = Number(buyPrice);
  }
  if (sellPrice !== undefined && sellPrice !== null && sellPrice !== "") {
    updatePayload.sell_price = Number(sellPrice);
  }

  const { error: updateError } = await supabase
    .from("inventory")
    .update(updatePayload)
    .eq("shop_id", profile.shop_id);
  if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 });

  const { error: txError } = await supabase.from("transactions").insert({
    shop_id: profile.shop_id,
    type: "RESTOCK",
    quantity: qty,
    buy_price: updatePayload.buy_price ?? inventory.buy_price,
    sell_price: updatePayload.sell_price ?? inventory.sell_price,
  });
  if (txError) return NextResponse.json({ error: txError.message }, { status: 500 });

  return NextResponse.json({ success: true, newStock });
}
