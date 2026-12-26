"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import { isIOSDevice, markDirectIOSHaptic } from "@/lib/feedback";

interface IOSHapticOverlayProps {
  className?: string;
  disabled?: boolean;
  stopPropagation?: boolean;
  onTap?: (e: React.MouseEvent<HTMLInputElement>) => void;
}

const emptySubscribe = () => () => {};

/**
 * Transparent native `<input type="checkbox" switch>` overlay for iOS WebKit.
 * Matches FlowGen: MUST always be rendered as a sibling next to a `<button>` or
 * `<a>` inside a `relative` wrapper (never nested inside `<a>`/`<button>`).
 * Sets `switch=""` synchronously via callback ref so WebKit lays out a native
 * Taptic Engine switch immediately on mount.
 */
export function IOSHapticOverlay({
  className = "",
  disabled = false,
  stopPropagation = false,
  onTap,
}: IOSHapticOverlayProps) {
  const isIOS = useSyncExternalStore(
    emptySubscribe,
    () => isIOSDevice(),
    () => false,
  );
  const inputRef = useRef<HTMLInputElement | null>(null);

  const attachSwitchRef = useCallback((el: HTMLInputElement | null) => {
    inputRef.current = el;
    if (el) {
      el.setAttribute("switch", "");
    }
  }, []);

  useEffect(() => {
    if (!isIOS || disabled) return;
    const el = inputRef.current;
    if (el && !el.hasAttribute("switch")) {
      el.setAttribute("switch", "");
    }
  }, [isIOS, disabled]);

  if (!isIOS || disabled) return null;

  return (
    <label
      aria-hidden="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          e.stopPropagation();
        }
      }}
      className={`pointer-events-auto absolute inset-0 z-20 m-0 flex cursor-pointer items-center justify-center overflow-hidden p-0 opacity-0 [touch-action:pan-y] [-webkit-tap-highlight-color:transparent] ${className}`.trim()}
    >
      <input
        ref={attachSwitchRef}
        type="checkbox"
        tabIndex={-1}
        aria-hidden="true"
        onChange={() => {
          markDirectIOSHaptic();
        }}
        onClick={(e) => {
          markDirectIOSHaptic();
          if (stopPropagation) {
            e.stopPropagation();
          }
          onTap?.(e);
        }}
        className="m-0 h-full w-full cursor-pointer border-0 p-0 opacity-0 [touch-action:pan-y]"
      />
    </label>
  );
}

interface HapticBoxProps {
  children: React.ReactNode;
  className?: string;
  overlayClassName?: string;
  disabled?: boolean;
  onTap?: (e: React.MouseEvent<HTMLInputElement>) => void;
}

/**
 * Convenience wrapper keeping `<IOSHapticOverlay />` strictly as a sibling
 * to the wrapped button or link inside a `relative` container.
 */
export function HapticBox({
  children,
  className = "relative inline-flex",
  overlayClassName = "rounded-full",
  disabled = false,
  onTap,
}: HapticBoxProps) {
  return (
    <span className={className}>
      {children}
      <IOSHapticOverlay
        className={overlayClassName}
        disabled={disabled}
        stopPropagation
        onTap={onTap}
      />
    </span>
  );
}
