"use client";

/**
 * Procedural Web Audio tactile sound effects + cross-platform mobile haptics.
 * Adapted from FlowGen for BerryJob:
 * - Audio: Pure sine chimes routed through a gentle 1150Hz low-pass filter with
 *   smooth attack/release envelopes for a warm, cute, velvety feel.
 * - Haptics: `navigator.vibrate(...)` with ERM-friendly pulse durations on
 *   Android, and WebKit's native `<input type="checkbox" switch>` Taptic Engine
 *   trigger on iOS 17.4–26.x+.
 * - Persists user mute preference in `localStorage` under `"berryjob_sound"`.
 */

const SOUND_STORAGE_KEY = "berryjob_sound";
const SOUND_EVENT = "berryjob:sound-changed";
const SOUND_VOLUME = 2.25;
const HAPTIC_SCALE = 1.5;

let sharedAudioCtx: AudioContext | null = null;
let masterFilter: BiquadFilterNode | null = null;
let silentBuffer: AudioBuffer | null = null;
let keepAliveSource: ConstantSourceNode | null = null;
let keepAliveGain: GainNode | null = null;
let warmupInstalled = false;
let hasUnlockedOnce = false;
let unlockInFlight = false;
let iosHapticLabel: HTMLLabelElement | null = null;
let lastDirectIOSHapticAt = 0;
let lastPointerDownAt = 0;
let lastFeedbackAt = 0;
let pendingIOSFallbackExpiresAt = 0;
let pendingAndroidPattern: { pattern: number[]; expiresAt: number } | null = null;
let hapticListenersInstalled = false;
let cleanupHapticListenersFn: (() => void) | null = null;

type VibrateFn = (pattern: VibratePattern) => boolean;

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const val = window.localStorage.getItem(SOUND_STORAGE_KEY);
    return val !== "false";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage errors in private mode
  }
  window.dispatchEvent(new Event(SOUND_EVENT));
}

export function subscribeSoundEnabled(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(SOUND_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SOUND_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function isIOSDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod|CriOS|FxiOS|EdgiOS/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export function markDirectIOSHaptic(): void {
  if (typeof performance === "undefined") return;
  lastDirectIOSHapticAt = performance.now();
  pendingIOSFallbackExpiresAt = 0;
}

function getNativeVibrate(): VibrateFn | null {
  if (typeof navigator === "undefined") return null;
  const nav = navigator as Navigator & {
    webkitVibrate?: VibrateFn;
    mozVibrate?: VibrateFn;
  };
  if (typeof nav.vibrate === "function") return nav.vibrate;
  if (typeof nav.webkitVibrate === "function") return nav.webkitVibrate;
  if (typeof nav.mozVibrate === "function") return nav.mozVibrate;
  return null;
}

function normalizePattern(pattern: number | number[]): number[] {
  const raw = Array.isArray(pattern) ? pattern : [pattern];
  const normalized: number[] = [];
  for (let i = 0; i < raw.length; i++) {
    const val = Number.isFinite(raw[i]) ? Math.max(0, Math.round(raw[i])) : 0;
    if (i % 2 === 0) {
      normalized.push(
        val === 0 ? 0 : Math.max(60, Math.round(val * HAPTIC_SCALE)),
      );
    } else {
      normalized.push(Math.max(35, val));
    }
  }
  return normalized.length > 0 ? normalized : [68];
}

function ensureIOSHapticControl(): HTMLLabelElement | null {
  if (typeof document === "undefined" || !document.body) return null;
  try {
    if (!iosHapticLabel || !document.body.contains(iosHapticLabel)) {
      const wrap = document.createElement("span");
      wrap.setAttribute("aria-hidden", "true");

      const input = document.createElement("input");
      input.type = "checkbox";
      input.id = "bj-ios-haptic";
      input.tabIndex = -1;
      input.setAttribute("aria-hidden", "true");
      input.setAttribute("switch", "");
      input.style.cssText =
        "position:fixed;top:0;left:0;width:1px;height:1px;margin:0;padding:0;opacity:0;pointer-events:none;-webkit-appearance:auto;appearance:auto;background-color:revert;border:revert;border-radius:revert;";
      input.addEventListener("click", (e) => e.stopPropagation());

      const label = document.createElement("label");
      label.htmlFor = "bj-ios-haptic";
      label.setAttribute("aria-hidden", "true");
      label.style.cssText =
        "position:fixed;top:0;left:0;width:0;height:0;margin:0;padding:0;border:0;opacity:0;overflow:hidden;";
      label.addEventListener("click", (e) => e.stopPropagation());

      wrap.appendChild(input);
      wrap.appendChild(label);
      document.body.appendChild(wrap);
      iosHapticLabel = label;
    }
    return iosHapticLabel;
  } catch {
    return null;
  }
}

function triggerIOSHaptic(): void {
  try {
    const label = ensureIOSHapticControl();
    label?.click();
  } catch {
    // Ignore restricted environments
  }
}

function ensureHapticListeners(): void {
  if (typeof window === "undefined" || hapticListenersInstalled) return;
  hapticListenersInstalled = true;

  const onPointerDownTrack = () => {
    lastPointerDownAt = performance.now();
  };

  const flushAndroidRetry = () => {
    const pending = pendingAndroidPattern;
    if (!pending) return;
    pendingAndroidPattern = null;
    if (performance.now() > pending.expiresAt) return;
    const vibrateFn = getNativeVibrate();
    if (!vibrateFn) return;
    try {
      vibrateFn.call(navigator, pending.pattern);
    } catch {
      // Ignore
    }
  };

  const flushIOSFallback = () => {
    if (pendingIOSFallbackExpiresAt <= 0) return;
    const expiresAt = pendingIOSFallbackExpiresAt;
    pendingIOSFallbackExpiresAt = 0;
    const now = performance.now();
    if (now <= expiresAt && now - lastDirectIOSHapticAt >= 250) {
      triggerIOSHaptic();
    }
  };

  window.addEventListener("pointerdown", onPointerDownTrack, {
    capture: true,
    passive: true,
  });
  window.addEventListener("touchstart", onPointerDownTrack, {
    capture: true,
    passive: true,
  });
  window.addEventListener("pointerup", flushAndroidRetry, {
    capture: true,
    passive: true,
  });
  window.addEventListener("touchend", flushAndroidRetry, {
    capture: true,
    passive: true,
  });
  window.addEventListener("click", flushAndroidRetry, {
    capture: true,
    passive: true,
  });
  window.addEventListener("touchend", flushIOSFallback, { passive: true });
  window.addEventListener("click", flushIOSFallback, { passive: true });

  cleanupHapticListenersFn = () => {
    hapticListenersInstalled = false;
    cleanupHapticListenersFn = null;
    window.removeEventListener("pointerdown", onPointerDownTrack, {
      capture: true,
    });
    window.removeEventListener("touchstart", onPointerDownTrack, {
      capture: true,
    });
    window.removeEventListener("pointerup", flushAndroidRetry, {
      capture: true,
    });
    window.removeEventListener("touchend", flushAndroidRetry, {
      capture: true,
    });
    window.removeEventListener("click", flushAndroidRetry, { capture: true });
    window.removeEventListener("touchend", flushIOSFallback);
    window.removeEventListener("click", flushIOSFallback);
  };
}

function stopKeepAlive(): void {
  if (keepAliveSource) {
    try {
      keepAliveSource.stop();
    } catch {
      // Ignore
    }
    try {
      keepAliveSource.disconnect();
    } catch {
      // Ignore
    }
    keepAliveSource = null;
  }
  if (keepAliveGain) {
    try {
      keepAliveGain.disconnect();
    } catch {
      // Ignore
    }
    keepAliveGain = null;
  }
}

function startKeepAlive(ctx: AudioContext): void {
  if (typeof document !== "undefined" && document.hidden) return;
  if (ctx.state !== "running" || keepAliveSource) return;
  try {
    if (typeof ctx.createConstantSource !== "function") return;
    const src = ctx.createConstantSource();
    src.offset.value = 0;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start(0);
    keepAliveSource = src;
    keepAliveGain = gain;
  } catch {
    stopKeepAlive();
  }
}

function primeHardware(ctx: AudioContext): void {
  try {
    if (!silentBuffer || silentBuffer.sampleRate !== ctx.sampleRate) {
      silentBuffer = ctx.createBuffer(1, 1, ctx.sampleRate);
    }
    const src = ctx.createBufferSource();
    src.buffer = silentBuffer;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore
  }
}

function ensureAudioGraph(): { ctx: AudioContext; out: AudioNode } | null {
  if (typeof window === "undefined") return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (sharedAudioCtx && sharedAudioCtx.state === "closed") {
      stopKeepAlive();
      sharedAudioCtx = null;
      masterFilter = null;
      silentBuffer = null;
    }

    if (!sharedAudioCtx) {
      try {
        sharedAudioCtx = new AudioCtx({ latencyHint: "interactive" });
      } catch {
        sharedAudioCtx = new AudioCtx();
      }
      const filter = sharedAudioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1150, sharedAudioCtx.currentTime);
      filter.Q.setValueAtTime(0.5, sharedAudioCtx.currentTime);
      filter.connect(sharedAudioCtx.destination);
      masterFilter = filter;
      silentBuffer = sharedAudioCtx.createBuffer(
        1,
        1,
        sharedAudioCtx.sampleRate,
      );

      const boundCtx = sharedAudioCtx;
      boundCtx.onstatechange = () => {
        if (boundCtx !== sharedAudioCtx) return;
        if (boundCtx.state === "running") {
          hasUnlockedOnce = true;
          startKeepAlive(boundCtx);
        } else {
          stopKeepAlive();
        }
      };
    }

    return {
      ctx: sharedAudioCtx,
      out: masterFilter ?? sharedAudioCtx.destination,
    };
  } catch {
    return null;
  }
}

function hasUserActivation(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = (
    navigator as Navigator & {
      userActivation?: { isActive?: boolean; hasBeenActive?: boolean };
    }
  ).userActivation;
  if (!ua) return true;
  return Boolean(ua.isActive || ua.hasBeenActive);
}

function unlockAudio(): void {
  if (sharedAudioCtx?.state === "running") {
    hasUnlockedOnce = true;
    startKeepAlive(sharedAudioCtx);
    return;
  }
  const graph = ensureAudioGraph();
  if (!graph) return;
  const { ctx } = graph;
  if (ctx.state === "running") {
    hasUnlockedOnce = true;
    primeHardware(ctx);
    startKeepAlive(ctx);
    return;
  }

  // Prime hardware synchronously inside the user gesture so iOS Safari unlocks
  // on the very first tap instead of waiting for an async resume callback.
  primeHardware(ctx);

  if (unlockInFlight) return;
  unlockInFlight = true;
  ctx
    .resume()
    .then(() => {
      if (ctx.state === "running") {
        hasUnlockedOnce = true;
        primeHardware(ctx);
        startKeepAlive(ctx);
      }
    })
    .catch(() => {})
    .finally(() => {
      unlockInFlight = false;
    });
}

export function initAudioWarmup(): () => void {
  if (typeof window === "undefined" || warmupInstalled) return () => {};
  warmupInstalled = true;

  if (isIOSDevice()) {
    ensureIOSHapticControl();
  }
  ensureHapticListeners();

  const onGesture = (e: Event) => {
    if (!e.isTrusted) return;
    if (sharedAudioCtx?.state === "running") return;
    if (unlockInFlight) return;
    if (!hasUserActivation()) return;
    unlockAudio();
  };

  const onVisibility = () => {
    if (typeof document === "undefined") return;
    if (document.hidden) {
      stopKeepAlive();
      if (sharedAudioCtx && sharedAudioCtx.state === "running") {
        sharedAudioCtx.suspend().catch(() => {});
      }
    } else if (
      hasUnlockedOnce &&
      sharedAudioCtx &&
      sharedAudioCtx.state === "suspended"
    ) {
      unlockAudio();
    }
  };

  const gestureEvents = [
    "pointerdown",
    "pointerup",
    "touchend",
    "click",
    "keydown",
  ] as const;
  gestureEvents.forEach((evt) => {
    window.addEventListener(evt, onGesture, { capture: true, passive: true });
  });
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    warmupInstalled = false;
    gestureEvents.forEach((evt) => {
      window.removeEventListener(evt, onGesture, { capture: true });
    });
    document.removeEventListener("visibilitychange", onVisibility);
    cleanupHapticListenersFn?.();
    stopKeepAlive();
  };
}

function getAudioOutput(): { ctx: AudioContext; out: AudioNode } | null {
  if (!isSoundEnabled()) return null;
  const activeGesture = hasUserActivation();
  if (!sharedAudioCtx && !activeGesture) return null;
  const graph = ensureAudioGraph();
  if (!graph) return null;
  try {
    if (graph.ctx.state !== "running") {
      if (activeGesture) {
        unlockAudio();
      } else if (!hasUnlockedOnce) {
        return null;
      }
    }
    return graph;
  } catch {
    return null;
  }
}

export function vibrate(pattern: number | number[]): void {
  const ios = isIOSDevice();
  if (ios) {
    const now = performance.now();
    if (now - lastDirectIOSHapticAt < 250) return;
    ensureHapticListeners();
    if (now - lastPointerDownAt < 32) {
      pendingIOSFallbackExpiresAt = now + 800;
    } else {
      triggerIOSHaptic();
    }
    return;
  }

  const vibrateFn = getNativeVibrate();
  if (!vibrateFn) return;
  const normalized = normalizePattern(pattern);
  try {
    const ok = vibrateFn.call(navigator, normalized);
    if (ok) {
      pendingAndroidPattern = null;
      return;
    }
  } catch {
    // Queue retry
  }

  pendingAndroidPattern = {
    pattern: normalized,
    expiresAt: performance.now() + 800,
  };
  ensureHapticListeners();
}

function playSmoothSine(
  ctx: AudioContext,
  out: AudioNode,
  startFreq: number,
  endFreq: number,
  startTime: number,
  duration: number,
  peakGain: number,
  attackSec = 0.016,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(Math.max(20, startFreq), startTime);
  if (endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, endFreq),
      startTime + duration,
    );
  }
  const scaledPeak = Math.max(0.0002, peakGain * SOUND_VOLUME);
  const attackTau = Math.max(0.004, attackSec * 0.45);
  const decayTau = Math.max(0.02, (duration - attackSec) * 0.34);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.setTargetAtTime(scaledPeak, startTime, attackTau);
  gain.gain.setTargetAtTime(0.00005, startTime + attackSec, decayTau);
  osc.connect(gain);
  gain.connect(out);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.08);
}

/** Soft velvety marimba pop for navigation & button taps. */
export function triggerNavFeedback(): void {
  const nowMs = typeof performance !== "undefined" ? performance.now() : 0;
  if (nowMs > 0 && nowMs - lastFeedbackAt < 50) return;
  lastFeedbackAt = nowMs;

  const audio = getAudioOutput();
  if (audio) {
    try {
      const now = audio.ctx.currentTime;
      playSmoothSine(audio.ctx, audio.out, 310, 390, now, 0.1, 0.054, 0.014);
    } catch {
      // Ignore
    }
  }
  vibrate([45]);
}

/** Loud, crisp two-layer marimba pop tuned for phone speakers when switching navbar tabs. */
export function triggerTabSwitchFeedback(): void {
  const nowMs = typeof performance !== "undefined" ? performance.now() : 0;
  if (nowMs > 0 && nowMs - lastFeedbackAt < 50) return;
  lastFeedbackAt = nowMs;

  const audio = getAudioOutput();
  if (audio) {
    try {
      const now = audio.ctx.currentTime;
      playSmoothSine(audio.ctx, audio.out, 360, 480, now, 0.13, 0.3, 0.008);
      playSmoothSine(audio.ctx, audio.out, 720, 960, now, 0.095, 0.13, 0.006);
    } catch {
      // Ignore
    }
  }
  vibrate([45]);
}

/** Warm two-note shimmer for clicking the BerryJob logo. */
export function triggerLogoFeedback(): void {
  if (typeof performance !== "undefined") {
    lastFeedbackAt = performance.now();
  }
  const audio = getAudioOutput();
  if (audio) {
    try {
      const now = audio.ctx.currentTime;
      playSmoothSine(audio.ctx, audio.out, 440, 440, now, 0.3, 0.04, 0.012);
      playSmoothSine(
        audio.ctx,
        audio.out,
        659.25,
        659.25,
        now + 0.025,
        0.32,
        0.032,
        0.014,
      );
    } catch {
      // Ignore
    }
  }
  vibrate([55]);
}

/** Bright, playful double dewdrop chime for tapping the 3D Berry Cluster. */
export function triggerBerryFeedback(): void {
  if (typeof performance !== "undefined") {
    lastFeedbackAt = performance.now();
  }
  const audio = getAudioOutput();
  if (audio) {
    try {
      const now = audio.ctx.currentTime;
      playSmoothSine(audio.ctx, audio.out, 587.33, 740, now, 0.18, 0.037, 0.01);
      playSmoothSine(
        audio.ctx,
        audio.out,
        880,
        1046.5,
        now + 0.06,
        0.24,
        0.026,
        0.012,
      );
    } catch {
      // Ignore
    }
  }
  vibrate([50, 40, 40]);
}

/** Warm, playful glass/wooden lid pop for tapping the 3D Cocoa Jar. */
export function triggerJarFeedback(): void {
  if (typeof performance !== "undefined") {
    lastFeedbackAt = performance.now();
  }
  const audio = getAudioOutput();
  if (audio) {
    try {
      const now = audio.ctx.currentTime;
      playSmoothSine(audio.ctx, audio.out, 210, 320, now, 0.14, 0.055, 0.01);
      playSmoothSine(
        audio.ctx,
        audio.out,
        420,
        360,
        now + 0.03,
        0.22,
        0.034,
        0.014,
      );
    } catch {
      // Ignore
    }
  }
  vibrate([55, 40, 45]);
}

/** Gentle ascending chime for successful saves or confirmations. */
export function triggerSuccessFeedback(): void {
  if (typeof performance !== "undefined") {
    lastFeedbackAt = performance.now();
  }
  const audio = getAudioOutput();
  if (audio) {
    try {
      const now = audio.ctx.currentTime;
      playSmoothSine(
        audio.ctx,
        audio.out,
        523.25,
        523.25,
        now,
        0.1,
        0.038,
        0.012,
      );
      playSmoothSine(
        audio.ctx,
        audio.out,
        659.25,
        659.25,
        now + 0.065,
        0.18,
        0.04,
        0.014,
      );
    } catch {
      // Ignore
    }
  }
  vibrate([45, 35, 40]);
}
