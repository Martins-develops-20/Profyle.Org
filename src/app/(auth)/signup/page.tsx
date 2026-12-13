"use client";

import { useState } from "react";
import Link from "next/link";
import { ProfyleLogo } from "@/components/brand/ProfyleLogo";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });
      if (signUpError) {
        setError(signUpError.message);
        return;
      }
      setMessage("Account created. Check your inbox to confirm your email address.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Configure Supabase environment variables in .env.local to enable sign-up."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F7FA] px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E8E8EF] bg-white p-8 shadow-sm">
        <Link href="/" className="inline-block">
          <ProfyleLogo />
        </Link>
        <h1 className="mt-6 text-2xl font-bold tracking-tight">Create your account</h1>
        <p className="mt-1 text-sm text-[#636370]">
          Build a truthful, polished resume with AI assistance.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium">
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E8E8EF] px-3 py-2 text-sm focus:border-[#7655F6] focus:outline-none"
              placeholder="Jordan Taylor"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E8E8EF] px-3 py-2 text-sm focus:border-[#7655F6] focus:outline-none"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E8E8EF] px-3 py-2 text-sm focus:border-[#7655F6] focus:outline-none"
              placeholder="At least 8 characters"
            />
          </div>

          <p className="text-xs leading-relaxed text-[#636370]">
            Privacy by default: your resume data stays private and is never used to invent credentials or train public models.
          </p>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-[#16845B]" role="status">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#5935D5] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4928B8] disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Get Started"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#636370]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#5935D5] hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
