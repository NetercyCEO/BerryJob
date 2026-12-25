"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, ShieldAlert, ShieldCheck, XCircle } from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type ConsentState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      clientName: string;
      redirectUri: string;
      scopes: string[];
    };

type Props = {
  authorizationId: string;
};

export function OAuthConsentCard({ authorizationId }: Props) {
  const [state, setState] = useState<ConsentState>({ status: "loading" });
  const [submitting, setSubmitting] = useState<"approve" | "deny" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadDetails() {
      const supabase = createClient();
      const { data, error } =
        await supabase.auth.oauth.getAuthorizationDetails(authorizationId);

      if (!active) return;

      if (error || !data) {
        setState({
          status: "error",
          message:
            error?.message ??
            "This authorization request is invalid or has expired.",
        });
        return;
      }

      if ("redirect_url" in data) {
        window.location.href = data.redirect_url;
        return;
      }

      const scopes = data.scope
        ? data.scope.split(" ").filter(Boolean)
        : ["email"];
      setState({
        status: "ready",
        clientName: data.client.name || "External MCP Client",
        redirectUri: data.redirect_uri,
        scopes,
      });
    }

    loadDetails();

    return () => {
      active = false;
    };
  }, [authorizationId]);

  async function handleDecision(decision: "approve" | "deny") {
    setSubmitting(decision);
    setActionError(null);

    const supabase = createClient();
    const res =
      decision === "approve"
        ? await supabase.auth.oauth.approveAuthorization(authorizationId, {
            skipBrowserRedirect: true,
          })
        : await supabase.auth.oauth.denyAuthorization(authorizationId, {
            skipBrowserRedirect: true,
          });

    if (res.error || !res.data?.redirect_url) {
      setActionError(
        res.error?.message ?? "Could not complete your authorization decision.",
      );
      setSubmitting(null);
      return;
    }

    window.location.href = res.data.redirect_url;
  }

  return (
    <div className="mx-auto w-full max-w-lg rounded-2xl border border-border bg-surface p-8 shadow-card">
      {state.status === "loading" && (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-accent" />
          <p className="mt-3 text-sm text-text-secondary">
            Loading authorization request...
          </p>
        </div>
      )}

      {state.status === "error" && (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-secondary text-error">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-semibold text-text-primary">
            Unable to authorize
          </h1>
          <p className="mt-2 text-sm text-text-secondary">{state.message}</p>
        </div>
      )}

      {state.status === "ready" && (
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-accent-muted px-3 py-1 text-xs font-medium text-accent">
            <ShieldCheck className="h-3.5 w-3.5" />
            OAuth 2.1 MCP Authorization
          </div>

          <h1 className="mt-4 text-2xl font-semibold text-text-primary">
            Authorize {state.clientName}
          </h1>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            This assistant is requesting access to your BerryJob account so it
            can read your profile, search Netherlands jobs, save company
            research, generate PDF resumes, and update your tracker.
          </p>

          <div className="mt-6 space-y-4 rounded-xl border border-border bg-surface-secondary p-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-text-muted">
                Requested Scopes
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {state.scopes.map((scope) => (
                  <span
                    key={scope}
                    className="inline-flex items-center gap-1 rounded-full bg-success-lightest px-2.5 py-0.5 text-xs font-medium text-success-foreground"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {scope}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-text-muted">
                Redirect Destination
              </p>
              <p className="mt-1 break-all text-xs text-text-secondary">
                {state.redirectUri}
              </p>
            </div>
          </div>

          {actionError && (
            <p className="mt-4 text-sm text-error">{actionError}</p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={submitting !== null}
              onClick={() => handleDecision("approve")}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {submitting === "approve" && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Approve Access
            </button>

            <button
              type="button"
              disabled={submitting !== null}
              onClick={() => handleDecision("deny")}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary transition-colors hover:bg-surface-secondary disabled:opacity-60"
            >
              {submitting === "deny" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <XCircle className="h-4 w-4 text-text-muted" />
              )}
              Deny
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
