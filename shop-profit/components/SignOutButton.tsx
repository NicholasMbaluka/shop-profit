"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";

export default function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Sign out error:", error);
      router.push("/login");
    }
  }

  return (
    <button
      onClick={handleSignOut}
      className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600"
    >
      Sign out
    </button>
  );
}
