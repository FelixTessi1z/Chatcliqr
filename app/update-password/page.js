"use client";

import ThemeToggle from "@/components/ThemeToggle";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function UpdatePassword() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function handleUpdate(e) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setMessage(error.message);
    else {
      setMessage("Password updated. Redirecting...");
      setTimeout(() => router.push("/login"), 1500);
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#0F172A]">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>

      <div className="glass max-w-md w-full p-8 rounded-xl border border-border">
        <div className="text-center mb-6">
          <div className="w-12 h-12 mx-auto bg-primary/10 rounded-xl flex items-center justify-center text-primary font-bold text-lg">
            LOGO
          </div>
          <h2 className="text-lg font-semibold text-white mt-2">Set a new password</h2>
          <p className="text-sm text-muted-foreground">Enter your new password below.</p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">
          <input
            type="password"
            required
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 bg-[#1E293B] text-white rounded-lg border border-border focus:ring-2 focus:ring-primary"
          />
          <button className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold">
            Update password
          </button>
        </form>

        {message && <p className="mt-4 text-sm text-accent text-center">{message}</p>}

        <p className="mt-4 text-sm text-center">
          Back to{" "}
          <a href="/login" className="text-primary hover:underline">
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
}