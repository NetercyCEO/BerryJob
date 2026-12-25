"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Sparkles,
  Trash2,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type GrantItem = {
  clientId: string;
  clientName: string;
  scopes: string[];
  grantedAt: string;
};

const MCP_TOOLS = [
  "get_profile_and_resume",
  "update_profile",
  "search_nl_jobs",
  "save_scored_jobs",
  "list_jobs",
  "fetch_company_pages",
  "save_company_research",
  "generate_resume_pdf",
  "update_application_status",
];

export function MuseConnectorCard() {
  const [mcpUrl, setMcpUrl] = useState("/api/mcp");
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [grants, setGrants] = useState<GrantItem[]>([]);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [disconnectingAll, setDisconnectingAll] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadGrants() {
      if (active) {
        setMcpUrl(`${window.location.origin}/api/mcp`);
      }
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.oauth.listGrants();
        if (!active) return;

        if (error) {
          setGrants([]);
          return;
        }

        const mapped: GrantItem[] = (data ?? []).map((g) => ({
          clientId: g.client.id,
          clientName: g.client.name || "Muse Connector",
          scopes: g.scopes,
          grantedAt: g.granted_at,
        }));
        setGrants(mapped);
      } catch {
        if (active) {
          setGrants([]);
        }
      }
    }

    loadGrants();
    return () => {
      active = false;
    };
  }, []);

  const setupPrompt = `Create a custom connector for BerryJob using its remote MCP server: ${mcpUrl}. Use standard MCP over HTTP with OAuth. If sign-in is required, provide the authorization link so I can complete it, and reuse the authenticated connection for all BerryJob tool calls.`;

  function handleConnectToMuse() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(setupPrompt).catch(() => {});
    }
    window.open("https://muse.ai/", "_blank", "noopener,noreferrer");
    setShowSteps(true);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 3000);
  }

  function copyText(text: string, target: "url" | "prompt") {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard
      .writeText(text)
      .then(() => {
        if (target === "url") {
          setCopiedUrl(true);
          setTimeout(() => setCopiedUrl(false), 2000);
        } else {
          setCopiedPrompt(true);
          setTimeout(() => setCopiedPrompt(false), 3000);
        }
      })
      .catch(() => {});
  }

  async function handleRevoke(clientId: string) {
    setRevokingId(clientId);
    const supabase = createClient();
    const { error } = await supabase.auth.oauth.revokeGrant({ clientId });
    if (!error) {
      setGrants((prev) => prev.filter((g) => g.clientId !== clientId));
    }
    setRevokingId(null);
  }

  async function handleDisconnectAll() {
    setDisconnectingAll(true);
    const supabase = createClient();
    for (const grant of grants) {
      await supabase.auth.oauth.revokeGrant({ clientId: grant.clientId });
    }
    setGrants([]);
    setShowSteps(false);
    setDisconnectingAll(false);
  }

  const isConnected = grants.length > 0;

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-accent-muted text-accent">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold leading-6 text-text-primary">
              Connect Your Muse Assistant
            </h2>
            <p className="mt-0.5 text-sm text-text-secondary">
              Chat with Muse to read your resume, find Dutch jobs &amp; MBO
              internships, research companies, and tailor your CV automatically.
            </p>
          </div>
        </div>

        {isConnected && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success-lightest px-3 py-1 text-xs font-medium text-success-foreground">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Connected
          </span>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {isConnected ? (
          <>
            <a
              href="https://muse.ai/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
            >
              <Sparkles className="h-4 w-4" />
              Open Muse
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              disabled={disconnectingAll}
              onClick={handleDisconnectAll}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:text-error disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" />
              {disconnectingAll ? "Disconnecting..." : "Disconnect"}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={handleConnectToMuse}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 sm:w-auto"
          >
            <Sparkles className="h-4 w-4" />
            Connect to Muse
            <ExternalLink className="h-4 w-4" />
          </button>
        )}
      </div>

      {!isConnected && showSteps && (
        <div className="mt-4 rounded-xl border border-border bg-accent-muted p-4">
          <p className="text-sm font-semibold text-text-primary">
            Almost done! We copied your connection message and opened Muse:
          </p>
          <ol className="mt-3 space-y-2.5 text-sm text-text-dark">
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                1
              </span>
              <span>
                Paste (<strong>Ctrl+V</strong> or <strong>⌘V</strong>) into
                the Muse chat and press <strong>Send</strong>.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                2
              </span>
              <span>
                Click the BerryJob link Muse replies with and tap{" "}
                <strong>Approve &amp; Connect</strong> — you&apos;re all set!
              </span>
            </li>
          </ol>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => copyText(setupPrompt, "prompt")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary"
            >
              {copiedPrompt ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success" />
                  Message copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy message again
                </>
              )}
            </button>
          </div>
        </div>
      )}

      <details className="mt-5 border-t border-border pt-3">
        <summary className="cursor-pointer select-none text-xs font-medium text-text-muted hover:text-text-secondary">
          Advanced setup details
        </summary>

        <div className="mt-4 space-y-4">
          <div className="grid gap-3 lg:grid-cols-[1.2fr_auto]">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-text-secondary">
                Remote MCP Server URL
              </span>
              <div className="flex items-center gap-2 rounded-lg border border-border bg-surface-secondary px-3 py-2">
                <code className="flex-1 truncate text-xs text-text-primary sm:text-sm">
                  {mcpUrl}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(mcpUrl, "url")}
                  className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-success" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy URL
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => copyText(setupPrompt, "prompt")}
                className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary lg:w-auto"
              >
                {copiedPrompt ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-success" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Setup Prompt
                  </>
                )}
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">
              Available Tools in Muse
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {MCP_TOOLS.map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-border bg-surface-secondary px-2.5 py-0.5 text-xs font-medium text-text-dark"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>

          {grants.length > 0 && (
            <div className="border-t border-border pt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">
                Authorized Clients
              </p>
              <div className="mt-3 space-y-2">
                {grants.map((grant) => (
                  <div
                    key={grant.clientId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-secondary px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-text-primary">
                        {grant.clientName}
                      </p>
                      <p className="text-xs text-text-muted">
                        Scopes: {grant.scopes.join(", ") || "email"}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={revokingId === grant.clientId}
                      onClick={() => handleRevoke(grant.clientId)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:text-error disabled:opacity-60"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Revoke
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </details>
    </section>
  );
}
