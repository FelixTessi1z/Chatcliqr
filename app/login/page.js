"use client";

import ThemeToggle from "@/components/ThemeToggle";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabaseClient";
import AuthDivider from "@/components/AuthDivider";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return alert(error.message);
    alert("Signed in successfully!");
  }

  async function handleGoogleSignIn() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: "http://localhost:3000/" },
    });
    if (error) alert(error.message);
  }

  async function handleMagicLink() {
    if (!email) return alert("Enter your email first!");
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ email });
    setLoading(false);
    if (error) return alert(error.message);
    alert("Magic link sent — check your inbox.");
  }

  return (
  <div className="relative min-h-screen flex items-center justify-center bg-neutral-950
">
    <div className="absolute top-6 right-6">
      <ThemeToggle />
    </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="glass-strong max-w-lg w-full p-10 rounded-2xl border border-border shadow-xl"
      >
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-bold text-lg">
              LOGO
            </div>
          </div>
          <h1 className="text-2xl font-semibold text-white">
            Welcome back to <span className="text-primary">Chatcliqr</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            Sign in to manage your AI chatbots effortlessly.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 bg-[#1E293B] text-white rounded-lg border border-border focus:ring-2 focus:ring-primary"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 bg-[#1E293B] text-white rounded-lg border border-border focus:ring-2 focus:ring-primary"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg btn-click bg-primary text-primary-foreground font-semibold"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="flex justify-between items-center mt-3">
          <button
            onClick={handleMagicLink}
            className="text-sm text-accent hover:underline"
          >
            Send magic link
          </button>
          <Link href="/reset-password" className="text-sm text-muted-foreground hover:underline">
            Forgot password?
          </Link>
        </div>

        <AuthDivider />

        <button
          onClick={handleGoogleSignIn}
          className="w-full flex items-center justify-center gap-3 py-3 rounded-lg bg-white text-gray-900 font-semibold hover:shadow-md transition"
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google"
            className="w-5 h-5"
          />
          Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Don’t have an account?{" "}
          <Link href="/signup" className="text-primary hover:underline">
            Create one
          </Link>
        </p>
      </motion.div>
	<div className="absolute top-6 right-6">
  	<ThemeToggle />
	</div>

    </div>
  );
}
