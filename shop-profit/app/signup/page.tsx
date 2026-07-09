"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase-browser";
import { BigButton } from "@/components/ui";

export default function SignupPage() {
  const router = useRouter();

  const [shopName, setShopName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();

      // 1. Create the auth user
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });
      if (signUpError) throw signUpError;

      const user = signUpData.user;
      if (!user) {
        // Email confirmation flow — no active session yet
        setError("Check your email to confirm your account, then log in.");
        setLoading(false);
        return;
      }

      // 2. Create the shop
      const { data: shop, error: shopError } = await supabase
        .from("shops")
        .insert({ name: shopName || "My Shop" })
        .select()
        .single();
      if (shopError) throw shopError;

      // 3. Create the profile linking user -> shop
      const { error: profileError } = await supabase.from("profiles").insert({
        id: user.id,
        email,
        shop_id: shop.id,
      });
      if (profileError) throw profileError;

      // 4. Create the inventory row for the shop
      const { error: invError } = await supabase.from("inventory").insert({
        shop_id: shop.id,
        stock_quantity: 0,
        buy_price: 0,
        sell_price: 0,
      });
      if (invError) throw invError;

      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-10">
      <h1 className="text-2xl font-bold text-gray-900">Create your shop account</h1>
      <p className="mt-1 text-sm text-gray-500">Takes less than a minute.</p>

      <form onSubmit={handleSignup} className="mt-8 space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-600">Shop name</label>
          <input
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            placeholder="e.g. Mama Wanjiku Shop"
            className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3.5 outline-none focus:border-brand-500"
            required
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-600">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3.5 outline-none focus:border-brand-500"
            required
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-600">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            minLength={6}
            className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3.5 outline-none focus:border-brand-500"
            required
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <BigButton type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Create Account"}
        </BigButton>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-600">
          Log in
        </Link>
      </p>
    </main>
  );
}
