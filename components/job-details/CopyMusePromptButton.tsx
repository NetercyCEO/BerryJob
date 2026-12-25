"use client";

import { useState } from "react";
import { Check, ExternalLink, Sparkles } from "lucide-react";

type Props = {
  label: string;
  prompt: string;
  variant?: "primary" | "secondary";
  openMuse?: boolean;
};

export function CopyMusePromptButton({
  label,
  prompt,
  variant = "secondary",
  openMuse = true,
}: Props) {
  const [copied, setCopied] = useState(false);

  function handleClick() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(prompt).catch(() => {});
    }
    if (openMuse) {
      window.open("https://muse.ai/", "_blank", "noopener,noreferrer");
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 3500);
  }

  const className =
    variant === "primary"
      ? "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
      : "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary";

  return (
    <button type="button" onClick={handleClick} className={className}>
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" />
          Opened Muse! Just paste
        </>
      ) : (
        <>
          <Sparkles className="h-3.5 w-3.5" />
          {label}
          {openMuse && <ExternalLink className="h-3 w-3 opacity-80" />}
        </>
      )}
    </button>
  );
}
