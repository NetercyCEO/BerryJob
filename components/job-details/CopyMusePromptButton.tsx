"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

type Props = {
  label: string;
  prompt: string;
  variant?: "primary" | "secondary";
};

export function CopyMusePromptButton({
  label,
  prompt,
  variant = "secondary",
}: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  }

  const className =
    variant === "primary"
      ? "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
      : "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-primary transition-colors hover:bg-surface-secondary";

  return (
    <button type="button" onClick={handleCopy} className={className}>
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-success" />
          Copied! Paste in muse.ai
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          {label}
        </>
      )}
    </button>
  );
}
