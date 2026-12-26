"use client";

import { AlertCircle, Check, X } from "lucide-react";
import { useSyncExternalStore } from "react";

import { HapticBox } from "@/components/layout/IOSHapticOverlay";
import {
  dismissToast,
  getToastsSnapshot,
  subscribeToasts,
  type ToastItem,
} from "@/lib/toast";

const EMPTY_TOASTS: ToastItem[] = [];

function getServerToastsSnapshot(): ToastItem[] {
  return EMPTY_TOASTS;
}

export function Toaster() {
  const toasts = useSyncExternalStore(
    subscribeToasts,
    getToastsSnapshot,
    getServerToastsSnapshot,
  );

  if (toasts.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(7.25rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-center gap-2 md:bottom-auto md:left-auto md:right-6 md:top-20 md:items-end"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.tone === "error" ? "alert" : "status"}
          className="glass-dock animate-fg-fade pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-full border border-border px-4 py-2.5 text-xs font-medium text-text-primary shadow-card"
        >
          {toast.tone === "success" ? (
            <Check
              className="h-3.5 w-3.5 shrink-0 text-success"
              aria-hidden="true"
            />
          ) : toast.tone === "error" ? (
            <AlertCircle
              className="h-3.5 w-3.5 shrink-0 text-error"
              aria-hidden="true"
            />
          ) : (
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
              aria-hidden="true"
            />
          )}

          <span className="leading-snug">{toast.message}</span>

          {toast.actionLabel && toast.onAction && (
            <HapticBox overlayClassName="rounded-full">
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  dismissToast(toast.id);
                }}
                className="shrink-0 rounded-full bg-accent-light px-2.5 py-1 text-xs font-semibold text-accent transition-opacity hover:opacity-90"
              >
                {toast.actionLabel}
              </button>
            </HapticBox>
          )}

          <HapticBox overlayClassName="rounded-full">
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="-mr-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-surface-tertiary hover:text-text-primary"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </HapticBox>
        </div>
      ))}
    </div>
  );
}
