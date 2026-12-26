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
      <div className="mx-auto h-[150px] w-full max-w-[220px] sm:h-[200px] sm:max-w-[260px] lg:h-[280px] lg:max-w-[320px]" />
    ),
  },
);

type AuthMode = "signin" | "signup";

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

    if (password.length < 6) {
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
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="mx-auto flex min-h-[100svh] max-w-5xl items-center justify-center px-4 py-4 sm:px-6 sm:py-10">
      <div className="grid w-full overflow-hidden rounded-[24px] border border-border bg-surface shadow-card lg:grid-cols-[1.05fr_0.95fr]">
        <div className="landing-hero-glow flex flex-col items-center justify-between gap-2.5 border-b border-border p-4 text-center sm:gap-4 sm:p-8 lg:border-b-0 lg:border-r">
          <div className="flex w-full items-center justify-between gap-2">
            <Logo href="/" showWordmark />
            <ThemeToggle className="bg-surface/80 backdrop-blur-sm" />
          </div>

          <div className="w-full">
            <CocoaJar3D className="h-[150px] w-full max-w-[220px] sm:h-[200px] sm:max-w-[260px] lg:h-[280px] lg:max-w-[320px]" />
          </div>

          <h1 className="font-display max-w-sm text-xl font-medium leading-tight tracking-[-0.02em] text-text-darkest sm:text-2xl lg:text-3xl">
            Your calm space for Dutch roles &amp;{" "}
            <em className="italic-accent text-accent">internships.</em>
          </h1>
        </div>

        <div className="flex flex-col justify-center p-4 sm:p-8">
          <h2 className="text-xl font-semibold leading-7 text-text-primary sm:text-2xl sm:leading-8 lg:text-3xl lg:leading-9">
            {mode === "signin" ? "Welcome back" : "Create account"}
          </h2>

          <div className="relative mt-4 grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface-secondary p-1 sm:mt-6">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-1 left-1 rounded-lg bg-surface shadow-card transition-transform duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              style={{
                width: "calc((100% - 0.5rem) / 2)",
                transform: `translate3d(${(mode === "signin" ? 0 : 1) * 100}%, 0, 0)`,
              }}
            />
            {(
              [
                { key: "signin", label: "Sign in" },
                { key: "signup", label: "Sign up" },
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
              className="mt-4 rounded-xl border border-error bg-surface-secondary px-4 py-3 text-sm text-error sm:mt-5"
            >
              {formError}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2 rounded-xl border border-success-light bg-success-lightest px-4 py-3 text-sm text-success-foreground sm:mt-5"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="mt-4 space-y-3.5 sm:mt-6 sm:space-y-4"
          >
            <div className="relative">
              <label htmlFor="auth-email" className="sr-only">
                Email
              </label>
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className={inputClass}
              />
            </div>

            <div className="relative">
              <label htmlFor="auth-password" className="sr-only">
                Password
              </label>
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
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
                placeholder="Password (6+ characters)"
                className={inputClass}
              />
            </div>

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
                {mode === "signin" ? "Sign in" : "Create account"}
              </button>
            </HapticBox>
          </form>
        </div>
      </div>
    </section>
  );
}
