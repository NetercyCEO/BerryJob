"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Plug, Trash2 } from "lucide-react";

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
  const [grants, setGrants] = useState<GrantItem[]>([]);
  const [grantsError, setGrantsError] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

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
          setGrantsError(
            "Enable OAuth 2.1 Server in Supabase Authentication settings to view active Muse grants.",
          );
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
          setGrantsError(
            "Enable OAuth 2.1 Server in Supabase Authentication settings to view active Muse grants.",
          );
        }
      }
    }

    loadGrants();
    return () => {
      active = false;
    };
  }, []);

  const setupPrompt = `Create a custom connector for BerryJob using its remote MCP server: ${mcpUrl}. Use standard MCP over HTTP with OAuth. If sign-in is required, provide the authorization link so I can complete it, and reuse the authenticated connection for all BerryJob tool calls.`;

  async function copyText(text: string, target: "url" | "prompt") {
    try {
      await navigator.clipboard.writeText(text);
      if (target === "url") {
        setCopiedUrl(true);
        setTimeout(() => setCopiedUrl(false), 2000);
      } else {
        setCopiedPrompt(true);
        setTimeout(() => setCopiedPrompt(false), 2000);
      }
    } catch {
      // Clipboard unavailable in insecure context
    }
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

  return (
    <section className="rounded-2xl border border-border bg-surface p-6 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-accent-muted text-accent">
            <Plug className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold leading-6 text-text-primary">
              Muse Custom Connector (MCP + OAuth 2.1)
            </h2>
            <p className="mt-0.5 text-sm text-text-secondary">
              Connect BerryJob directly inside{" "}
              <a
                href="https://muse.ai/"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-accent underline underline-offset-2"
              >
                muse.ai
              </a>{" "}
              so you chat with Muse and it runs all job hunting actions on your
              your BerryJob account—no API key required.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center rounded-full bg-info-lightest px-3 py-1 text-xs font-medium text-info-foreground">
          9 MCP Tools Ready
        </span>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.2fr_auto]">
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
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 lg:w-auto"
          >
            {copiedPrompt ? (
              <>
                <Check className="h-4 w-4" />
                Prompt Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy Muse Setup Prompt
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mt-5">
        <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">
          Available Tools in Muse
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {MCP_TOOLS.map((tool) => (
            <span
              key={tool}
              className="rounded-full bg-surface-secondary px-2.5 py-0.5 text-xs font-medium text-text-dark border border-border"
            >
              {tool}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">
          Authorized MCP Clients
        </p>
        {grantsError ? (
          <p className="mt-2 text-xs text-text-muted">{grantsError}</p>
        ) : grants.length === 0 ? (
          <p className="mt-2 text-xs text-text-muted">
            No MCP clients connected yet. Open this page on your live HTTPS URL
            and paste the setup prompt inside muse.ai to connect.
          </p>
        ) : (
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
        )}
      </div>
    </section>
  );
}
