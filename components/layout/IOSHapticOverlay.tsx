"use client";

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import { isIOSDevice, markDirectIOSHaptic } from "@/lib/feedback";

interface IOSHapticOverlayProps {
  className?: string;
  disabled?: boolean;
  stopPropagation?: boolean;
  onTap?: (e: React.MouseEvent<HTMLInputElement>) => void;
}

const emptySubscribe = () => () => {};

/**
 * Transparent native `<input type="checkbox" switch>` overlay for iOS Safari.
 * Renders nothing during SSR or on non-iOS devices; on iOS, a physical tap
 * directly toggles the native switch to trigger the Taptic Engine on iOS 17.4–26.x+.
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
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isIOS || disabled) return;
    const el = inputRef.current;
    if (el) {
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
        ref={inputRef}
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
