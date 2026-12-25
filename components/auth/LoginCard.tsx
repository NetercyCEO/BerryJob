"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type AuthMode = "signin" | "signup" | "magic";

const errorMessages: Record<string, string> = {
  callback: "We could not finish signing you in. Please try again.",
  config:
    "Supabase environment variables are not configured yet. Add them to .env.local to sign in.",
};

type Props = {
  error?: string;
  next?: string;
};

const inputClass =
  "w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";

export function LoginCard({ error, next }: Props) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(
    error ? (errorMessages[error] ?? errorMessages.callback) : null,
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function buildCallbackUrl(): string {
    const url = new URL("/callback", window.location.origin);
    if (next) {
      url.searchParams.set("next", next);
    }
    return url.toString();
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setFormError(null);
    setSuccessMessage(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFormError("Please enter your email address.");
      return;
    }

    if (mode !== "magic" && password.length < 6) {
      setFormError("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createClient();

      if (mode === "signin") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (signInError) {
          setFormError(signInError.message);
          return;
        }
        router.push(next ?? "/dashboard");
        router.refresh();
        return;
      }

      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: buildCallbackUrl(),
          },
        });
        if (signUpError) {
          setFormError(signUpError.message);
          return;
        }
        if (data.session) {
          router.push(next ?? "/profile");
          router.refresh();
          return;
        }
        setSuccessMessage(
          "Account created! Check your email to confirm your address before signing in.",
        );
        return;
      }

      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: trimmedEmail,
        options: {
          emailRedirectTo: buildCallbackUrl(),
        },
      });
      if (otpError) {
        setFormError(otpError.message);
        return;
      }
      setSuccessMessage("Check your inbox for your 1-click sign-in link.");
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1440px] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[24px] border border-border bg-surface shadow-card lg:grid-cols-[1.05fr_0.95fr]">
        <div className="landing-hero-glow flex min-h-[420px] flex-col justify-between border-b border-border p-8 sm:p-10 lg:border-b-0 lg:border-r">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-text-secondary">
              <ShieldCheck aria-hidden="true" className="h-4 w-4 text-accent" />
              Made for your NL job search
            </div>
            <h1 className="font-display mt-8 max-w-xl text-[clamp(2.4rem,4.8vw,4.2rem)] font-medium leading-[0.96] tracking-[-0.03em] text-text-darkest">
              Sign in and let BerryJob do the{" "}
              <em className="italic-accent text-accent">heavy lifting.</em>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-text-secondary">
              Discover Netherlands jobs and MBO-eligible internships, research
              companies, generate tailored PDF resumes, and manage your Kanban
              tracker — all inside BerryJob.
            </p>
          </div>

          <div className="mt-8 flex items-start gap-3 rounded-xl border border-border bg-surface p-4">
            <Sparkles className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent" />
            <p className="text-xs leading-5 text-text-secondary">
              <span className="font-semibold text-text-primary">
                Built-in AI Assistant:
              </span>{" "}
              No setup or API keys needed — just sign in, upload your resume,
              and find matching Dutch jobs &amp; MBO internships.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center p-8 sm:p-10">
          <h2 className="text-3xl font-semibold leading-9 text-text-primary">
            {mode === "signin"
              ? "Welcome back"
              : mode === "signup"
                ? "Create account"
                : "Sign in with Magic Link"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            {mode === "signin"
              ? "Enter your email and password to access BerryJob."
              : mode === "signup"
                ? "Register with your email to start finding Netherlands jobs."
                : "We will send a 1-click sign-in link to your email."}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-1 rounded-xl border border-border bg-surface-secondary p-1">
            {(
              [
                { key: "signin", label: "Sign in" },
                { key: "signup", label: "Sign up" },
                { key: "magic", label: "Magic link" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => switchMode(tab.key)}
                className={`rounded-lg py-1.5 text-xs font-medium transition-colors ${
                  mode === tab.key
                    ? "bg-surface text-text-primary shadow-card"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {formError && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-error bg-surface-secondary px-4 py-3 text-sm text-error"
            >
              {formError}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mt-5 flex items-start gap-2 rounded-lg border border-success-light bg-success-lightest px-4 py-3 text-sm text-success-foreground"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="auth-email"
                className="text-xs font-medium uppercase tracking-wide text-text-secondary"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            {mode !== "magic" && (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="auth-password"
                  className="text-xs font-medium uppercase tracking-wide text-text-secondary"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={
                      mode === "signin" ? "current-password" : "new-password"
                    }
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "signin"
                ? "Sign in"
                : mode === "signup"
                  ? "Create account"
                  : "Send Magic Link"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
