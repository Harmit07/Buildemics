"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Sparkles, UserCheck, ShieldCheck } from "lucide-react";

interface AuthFormProps {
  mode: "login" | "signup";
  googleEnabled: boolean;
  oauthError?: string;
}

export function AuthForm({ mode, googleEnabled, oauthError }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(oauthError ?? "");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const endpoint = mode === "signup" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "signup" ? { name, email, password } : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Authentication failed.");
        return;
      }

      router.push("/profile");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoLogin(type: "student" | "admin") {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not start demo session.");
        return;
      }

      router.push(type === "admin" ? "/admin" : "/profile");
      router.refresh();
    } catch {
      setError("Network error starting demo session.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-14">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-lavender px-3 py-1 text-xs font-semibold text-spark">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Buildemics Student Portal</span>
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink">
          {mode === "signup" ? "Create your student account" : "Sign in to Buildemics"}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          {mode === "signup"
            ? "Upload your resume or projects and build your public directory card."
            : "Manage your consent, upload resumes, and publish your research card."}
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
          >
            {error}
          </div>
        )}

        {googleEnabled && (
          <div className="mt-5">
            <a
              href="/api/auth/google"
              className="flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-slate-50 transition-colors"
            >
              <span>Continue with Google</span>
            </a>
            <div className="relative my-5 flex items-center">
              <div className="flex-grow border-t border-slate-200" />
              <span className="mx-3 text-xs font-medium text-slate-400">or with email</span>
              <div className="flex-grow border-t border-slate-200" />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === "signup" && (
            <div>
              <label htmlFor="auth-name" className="block text-sm font-semibold text-ink">
                Full name <span aria-hidden="true">*</span>
              </label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-semibold text-ink">
              Email address <span aria-hidden="true">*</span>
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@school.edu"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-ink"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="auth-password" className="block text-sm font-semibold text-ink">
                Password <span aria-hidden="true">*</span>
              </label>
            </div>
            {mode === "signup" && (
              <p id="password-hint" className="mt-0.5 text-xs text-slate-500">
                At least 8 characters.
              </p>
            )}
            <div className="relative mt-1">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                aria-describedby={mode === "signup" ? "password-hint" : undefined}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-11 text-sm text-ink"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-ink cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-11 w-full items-center justify-center rounded-xl bg-spark px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-deep transition-colors disabled:opacity-60 cursor-pointer"
          >
            {submitting
              ? "Please wait..."
              : mode === "signup"
              ? "Create account & open profile"
              : "Sign in"}
          </button>
        </form>

        {/* Instant Evaluator / Test Accounts */}
        <div className="mt-6 rounded-2xl border border-spark/20 bg-lavender/60 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-deep">
            Quick Test Logins
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Test the full student onboarding flow or admin researcher badge toggle in one click.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDemoLogin("student")}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-spark ring-1 ring-spark/25 hover:bg-spark hover:text-white transition-colors cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Demo Student</span>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleDemoLogin("admin")}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-deep ring-1 ring-deep/25 hover:bg-deep hover:text-white transition-colors cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Demo Admin</span>
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-sm text-slate-600">
          {mode === "signup" ? (
            <>
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-spark hover:underline">
                Sign in
              </Link>
            </>
          ) : (
            <>
              New student?{" "}
              <Link href="/signup" className="font-semibold text-spark hover:underline">
                Create an account
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
