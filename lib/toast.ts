"use client";

import { triggerSuccessFeedback } from "@/lib/feedback";

export type ToastTone = "default" | "success" | "error";

export type ToastOptions = {
  message: string;
  tone?: ToastTone;
  durationMs?: number;
  actionLabel?: string;
  onAction?: () => void;
};

export type ToastItem = {
  id: string;
  message: string;
  tone: ToastTone;
  durationMs: number;
  actionLabel?: string;
  onAction?: () => void;
};

const MAX_TOASTS = 3;
const DEFAULT_DURATION_MS = 2400;
const ACTION_DURATION_MS = 4200;

let toasts: ToastItem[] = [];
let toastCounter = 0;

const listeners = new Set<() => void>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();

function emitChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

function clearTimer(id: string): void {
  const timer = timers.get(id);
  if (timer !== undefined) {
    clearTimeout(timer);
    timers.delete(id);
  }
}

export function showToast(opts: string | ToastOptions): string {
  const normalized: ToastOptions =
    typeof opts === "string" ? { message: opts } : opts;

  const tone: ToastTone = normalized.tone ?? "default";
  const durationMs =
    normalized.durationMs ??
    (normalized.actionLabel ? ACTION_DURATION_MS : DEFAULT_DURATION_MS);

  toastCounter += 1;
  const id = `toast-${toastCounter}-${Date.now()}`;

  const item: ToastItem = {
    id,
    message: normalized.message,
    tone,
    durationMs,
    actionLabel: normalized.actionLabel,
    onAction: normalized.onAction,
  };

  if (toasts.length >= MAX_TOASTS) {
    const evicted = toasts.slice(0, toasts.length - (MAX_TOASTS - 1));
    for (const old of evicted) {
      clearTimer(old.id);
    }
    toasts = [...toasts.slice(-(MAX_TOASTS - 1)), item];
  } else {
    toasts = [...toasts, item];
  }

  if (typeof window !== "undefined") {
    if (tone === "success" || tone === "default") {
      triggerSuccessFeedback();
    }

    if (durationMs > 0) {
      const timer = setTimeout(() => {
        dismissToast(id);
      }, durationMs);
      timers.set(id, timer);
    }
  }

  emitChange();
  return id;
}

export function dismissToast(id: string): void {
  clearTimer(id);
  const next = toasts.filter((toast) => toast.id !== id);
  if (next.length === toasts.length) return;
  toasts = next;
  emitChange();
}

export function subscribeToasts(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getToastsSnapshot(): ToastItem[] {
  return toasts;
}
