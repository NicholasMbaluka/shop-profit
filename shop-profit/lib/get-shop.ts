import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

export async function getShopContext() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*, shops(*)")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/login");

  const { data: inventory } = await supabase
    .from("inventory")
    .select("*")
    .eq("shop_id", profile.shop_id)
    .single();

  return {
    supabase,
    user,
    profile,
    shop: profile.shops,
    inventory,
  };
}
