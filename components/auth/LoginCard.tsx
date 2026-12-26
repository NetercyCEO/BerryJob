"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CheckCircle2, Loader2, Lock, Mail } from "lucide-react";

import { HapticBox, IOSHapticOverlay } from "@/components/layout/IOSHapticOverlay";
import { Logo } from "@/components/layout/Logo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { triggerNavFeedback } from "@/lib/feedback";
import { createClient } from "@/lib/supabase/client";

const CocoaJar3D = dynamic(
  () => import("@/components/3d/CocoaJar3D").then((m) => m.CocoaJar3D),
  {
    ssr: false,
    loading: () => (
      <div className="mx-auto h-[240px] w-full max-w-[320px] sm:h-[280px]" />
    ),
  },
);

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
  "w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";

export function LoginCard({ error, next }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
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
    triggerNavFeedback();
    setMode(nextMode);
    setFormError(null);
    setSuccessMessage(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    triggerNavFeedback();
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
    <section className="mx-auto flex min-h-[100svh] max-w-5xl items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid w-full overflow-hidden rounded-[24px] border border-border bg-surface shadow-card lg:grid-cols-[1.05fr_0.95fr]">
        <div className="landing-hero-glow flex flex-col items-center justify-between gap-4 border-b border-border p-6 text-center sm:p-10 lg:border-b-0 lg:border-r">
          <div className="flex w-full items-center justify-between gap-2">
            <Logo href="/" />
            <ThemeToggle className="bg-surface/80 backdrop-blur-sm" />
          </div>

          <div className="my-2 w-full">
            <CocoaJar3D />
          </div>

          <h1 className="font-display max-w-sm text-2xl font-medium leading-tight tracking-[-0.02em] text-text-darkest sm:text-3xl">
            Your calm space for Dutch roles &amp;{" "}
            <em className="italic-accent text-accent">internships.</em>
          </h1>
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-10">
          <h2 className="text-2xl font-semibold leading-8 text-text-primary sm:text-3xl sm:leading-9">
            {mode === "signin"
              ? "Welcome back"
              : mode === "signup"
                ? "Create account"
                : "Sign in with Magic Link"}
          </h2>

          <div className="relative mt-6 grid grid-cols-3 gap-1 rounded-xl border border-border bg-surface-secondary p-1">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-1 left-1 rounded-lg bg-surface shadow-card transition-transform duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              style={{
                width: "calc((100% - 0.5rem) / 3)",
                transform: `translate3d(${
                  (mode === "signin" ? 0 : mode === "signup" ? 1 : 2) * 100
                }%, 0, 0)`,
              }}
            />
            {(
              [
                { key: "signin", label: "Sign in" },
                { key: "signup", label: "Sign up" },
                { key: "magic", label: "Magic link" },
              ] as const
            ).map((tab) => (
              <div key={tab.key} className="relative z-10">
                <button
                  type="button"
                  onClick={() => switchMode(tab.key)}
                  className={`w-full rounded-lg py-1.5 text-xs font-medium transition-colors duration-500 ease-out ${
                    mode === tab.key
                      ? "text-text-primary"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {tab.label}
                </button>
                <IOSHapticOverlay
                  className="rounded-lg"
                  stopPropagation
                  onTap={() => switchMode(tab.key)}
                />
              </div>
            ))}
          </div>

          {formError && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-error bg-surface-secondary px-4 py-3 text-sm text-error"
            >
              {formError}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mt-5 flex items-start gap-2 rounded-xl border border-success-light bg-success-lightest px-4 py-3 text-sm text-success-foreground"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form ref={formRef} onSubmit={handleSubmit} className="mt-6 space-y-4">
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

            <HapticBox
              className="relative block w-full"
              overlayClassName="rounded-full"
              disabled={isLoading}
              onTap={() => formRef.current?.requestSubmit()}
            >
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === "signin"
                  ? "Sign in"
                  : mode === "signup"
                    ? "Create account"
                    : "Send Magic Link"}
              </button>
            </HapticBox>
          </form>
        </div>
      </div>
    </section>
  );
}
