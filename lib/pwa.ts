"use client";

import { isIOSDevice } from "@/lib/feedback";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export type PwaPlatform = "ios" | "android" | "desktop-safari" | "desktop";

export type PwaInstallState = {
  mounted: boolean;
  isStandalone: boolean;
  isInstalled: boolean;
  canNativePrompt: boolean;
  isModalOpen: boolean;
  showFallbackHint: boolean;
  platform: PwaPlatform;
};

const DISMISS_SESSION_KEY = "berryjob_install_popup_dismissed";

const SERVER_STATE: PwaInstallState = {
  mounted: false,
  isStandalone: false,
  isInstalled: false,
  canNativePrompt: false,
  isModalOpen: false,
  showFallbackHint: false,
  platform: "desktop",
};

let state: PwaInstallState = SERVER_STATE;
let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

function updateState(patch: Partial<PwaInstallState>): void {
  const next: PwaInstallState = { ...state, ...patch };
  const changed =
    next.mounted !== state.mounted ||
    next.isStandalone !== state.isStandalone ||
    next.isInstalled !== state.isInstalled ||
    next.canNativePrompt !== state.canNativePrompt ||
    next.isModalOpen !== state.isModalOpen ||
    next.showFallbackHint !== state.showFallbackHint ||
    next.platform !== state.platform;

  if (!changed) return;
  state = next;
  notify();
}

function detectPwaPlatform(): PwaPlatform {
  if (typeof window === "undefined") return "desktop";
  if (isIOSDevice()) return "ios";

  const ua = window.navigator.userAgent;
  if (/android/i.test(ua)) return "android";

  if (/^((?!chrome|android|crios|fxios|edg).)*safari/i.test(ua)) {
    return "desktop-safari";
  }

  return "desktop";
}

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

let captureRefCount = 0;
let teardownListeners: (() => void) | null = null;

export function initPwaInstallCapture(): () => void {
  if (typeof window === "undefined") return () => {};

  captureRefCount += 1;

  if (!teardownListeners) {
    const mq = window.matchMedia?.("(display-mode: standalone)");

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      deferredPrompt = event as BeforeInstallPromptEvent;
      updateState({ canNativePrompt: true });
    };

    const onAppInstalled = () => {
      deferredPrompt = null;
      updateState({
        isInstalled: true,
        canNativePrompt: false,
        isModalOpen: false,
        showFallbackHint: false,
      });
    };

    const onDisplayModeChange = (event: MediaQueryListEvent) => {
      updateState({
        isStandalone: event.matches || isStandaloneMode(),
        isModalOpen: event.matches ? false : state.isModalOpen,
      });
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);
    mq?.addEventListener?.("change", onDisplayModeChange);

    teardownListeners = () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
      mq?.removeEventListener?.("change", onDisplayModeChange);
      teardownListeners = null;
    };
  }

  const standalone = isStandaloneMode();
  updateState({
    mounted: true,
    isStandalone: standalone,
    platform: detectPwaPlatform(),
  });

  return () => {
    captureRefCount = Math.max(0, captureRefCount - 1);
    if (captureRefCount === 0 && teardownListeners) {
      teardownListeners();
    }
  };
}

export function getPwaState(): PwaInstallState {
  return state;
}

export function getServerPwaState(): PwaInstallState {
  return SERVER_STATE;
}

export function subscribePwaState(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function openInstallModal(showFallbackHint = false): void {
  if (state.isStandalone || state.isInstalled) return;
  updateState({ isModalOpen: true, showFallbackHint });
}

export function closeInstallModal(markDismissed = true): void {
  if (markDismissed && typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(DISMISS_SESSION_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  }
  updateState({ isModalOpen: false, showFallbackHint: false });
}

export function hasDismissedInstallPopup(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(DISMISS_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export async function triggerPwaDownload(): Promise<
  "accepted" | "dismissed" | "unavailable"
> {
  if (!deferredPrompt) {
    updateState({ isModalOpen: true, showFallbackHint: true });
    return "unavailable";
  }

  const promptEvent = deferredPrompt;
  deferredPrompt = null;

  try {
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === "accepted") {
      updateState({
        isInstalled: true,
        canNativePrompt: false,
        isModalOpen: false,
        showFallbackHint: false,
      });
      return "accepted";
    }
    updateState({ canNativePrompt: false });
    return "dismissed";
  } catch {
    updateState({
      canNativePrompt: false,
      isModalOpen: true,
      showFallbackHint: true,
    });
    return "unavailable";
  }
}
