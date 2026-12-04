"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { CheckCircleBold, CloseCircleLinear, CopyLinear, RestartBold } from "solar-icon-set";

// ============================================================================
// SHARED MOBILE PWA HOOKS: REF-COUNTED BODY SCROLL LOCK & VISUAL VIEWPORT
// ============================================================================
let activeScrollLocks = 0;
let savedBodyScrollY = 0;

export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked || typeof window === "undefined") return;

    if (activeScrollLocks === 0) {
      savedBodyScrollY = window.scrollY;
      document.documentElement.style.overflow = "hidden";
      document.body.style.position = "fixed";
      document.body.style.top = `-${savedBodyScrollY}px`;
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";
      document.body.style.overflow = "hidden";
      document.body.style.overscrollBehavior = "none";
    }
    activeScrollLocks += 1;

    return () => {
      activeScrollLocks = Math.max(0, activeScrollLocks - 1);
      if (activeScrollLocks === 0) {
        document.documentElement.style.overflow = "";
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.left = "";
        document.body.style.right = "";
        document.body.style.width = "";
        document.body.style.overflow = "";
        document.body.style.overscrollBehavior = "";
        window.scrollTo(0, savedBodyScrollY);
      }
    };
  }, [locked]);
}

export function useVisualViewport(active: boolean) {
  const [vp, setVp] = useState<{ height: number; offsetTop: number } | null>(null);

  useEffect(() => {
    if (!active || typeof window === "undefined") {
      setVp(null);
      return;
    }

    const vv = window.visualViewport;
    if (!vv) {
      setVp(null);
      return;
    }

    const update = () => {
      // Only override container height when the virtual keyboard is actually open
      // (visualViewport shrinks significantly below layout innerHeight).
      // When keyboard is closed, return null so the shell fills full `inset-0` edge-to-edge.
      const keyboardOpen = window.innerHeight - vv.height > 120;
      if (!keyboardOpen) {
        setVp(null);
        return;
      }
      setVp({
        height: Math.round(vv.height),
        offsetTop: Math.max(0, Math.round(vv.offsetTop)),
      });
    };

    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, [active]);

  return vp;
}

// ============================================================================
// 1. LOADING BUTTON (Interior.dev pattern: zero layout shift, spring morph)
// ============================================================================
export type ButtonState = "idle" | "loading" | "success" | "error";

interface LoadingButtonProps {
  onClick: () => Promise<void> | void;
  idleLabel: string;
  loadingLabel?: string;
  successLabel?: string;
  icon?: React.ReactNode;
  variant?: "primary" | "gold" | "outline" | "danger";
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
}

export function LoadingButton({
  onClick,
  idleLabel,
  loadingLabel = "Working...",
  successLabel = "Done",
  icon,
  variant = "primary",
  disabled = false,
  className = "",
  type = "button",
}: LoadingButtonProps) {
  const [state, setState] = useState<ButtonState>("idle");
  const reduced = useReducedMotion();

  const handlePress = async () => {
    if (disabled || state === "loading") return;
    setState("loading");
    try {
      await onClick();
      setState("success");
      setTimeout(() => setState("idle"), 1800);
    } catch {
      setState("error");
      setTimeout(() => setState("idle"), 1800);
    }
  };

  const styles = {
    primary: "bg-[#121212] hover:bg-black text-white border border-zinc-800",
    gold: "bg-[#f8dc6c] hover:bg-[#ffdc50] text-[#121212] border border-[#eab308]/40",
    outline: "bg-white hover:bg-zinc-50 text-[#121212] border border-zinc-300",
    danger: "bg-red-600 hover:bg-red-700 text-white border border-red-700",
  }[variant];

  return (
    <motion.button
      type={type}
      disabled={disabled || state === "loading"}
      onClick={type === "button" ? handlePress : undefined}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      className={`relative min-h-[46px] px-4 rounded-xl font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 overflow-hidden transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${styles} ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {state === "loading" && (
          <motion.span
            key="loading"
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="inline-flex items-center gap-2"
          >
            <RestartBold size={16} className="animate-spin" />
            <span>{loadingLabel}</span>
          </motion.span>
        )}
        {state === "success" && (
          <motion.span
            key="success"
            initial={reduced ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="inline-flex items-center gap-1.5 text-emerald-400"
          >
            <CheckCircleBold
              size={17}
              className={variant === "gold" || variant === "outline" ? "text-emerald-700" : "text-emerald-400"}
            />
            <span className={variant === "gold" || variant === "outline" ? "text-emerald-800" : "text-emerald-300"}>
              {successLabel}
            </span>
          </motion.span>
        )}
        {state === "idle" || state === "error" ? (
          <motion.span
            key="idle"
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="inline-flex items-center gap-2"
          >
            {icon}
            <span>{state === "error" ? "Try Again" : idleLabel}</span>
          </motion.span>
        ) : null}
      </AnimatePresence>
    </motion.button>
  );
}

// ============================================================================
// 2. HOLD TO CONFIRM (Interior.dev pattern: outdoor-safe intentional press)
// ============================================================================
interface HoldToConfirmProps {
  onConfirm: () => Promise<void> | void;
  label: string;
  holdingLabel?: string;
  confirmedLabel?: string;
  durationMs?: number;
  variant?: "gold" | "danger" | "dark";
  disabled?: boolean;
  className?: string;
}

export function HoldToConfirm({
  onConfirm,
  label,
  holdingLabel = "Keep holding...",
  confirmedLabel = "Confirmed!",
  durationMs = 900,
  variant = "gold",
  disabled = false,
  className = "",
}: HoldToConfirmProps) {
  const [holding, setHolding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const startHold = () => {
    if (disabled || confirmed) return;
    setHolding(true);
    timerRef.current = setTimeout(async () => {
      setHolding(false);
      setConfirmed(true);
      try {
        await onConfirm();
      } finally {
        setTimeout(() => setConfirmed(false), 1800);
      }
    }, durationMs);
  };

  const cancelHold = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
  };

  const baseStyle = {
    gold: "bg-[#121212] text-[#f8dc6c] border border-zinc-800",
    dark: "bg-zinc-900 text-white border border-zinc-700",
    danger: "bg-red-50 text-red-700 border border-red-200",
  }[variant];

  const fillStyle = {
    gold: "bg-[#f8dc6c]/30",
    dark: "bg-white/20",
    danger: "bg-red-500/25",
  }[variant];

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={cancelHold}
      className={`relative min-h-[48px] px-5 rounded-xl font-bold text-xs sm:text-sm overflow-hidden select-none touch-none inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${baseStyle} ${className}`}
    >
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: holding ? 1 : 0 }}
        transition={{ duration: holding ? durationMs / 1000 : 0.15, ease: "linear" }}
        style={{ transformOrigin: "left" }}
        className={`absolute inset-0 ${fillStyle} pointer-events-none`}
      />
      <span className="relative z-10 inline-flex items-center gap-2">
        {confirmed ? (
          <>
            <CheckCircleBold size={17} className={reduced ? "" : "animate-bounce"} />
            <span>{confirmedLabel}</span>
          </>
        ) : (
          <span>{holding ? holdingLabel : label}</span>
        )}
      </span>
    </button>
  );
}

// ============================================================================
// 3. COPY BUTTON (Interior.dev pattern: icon morph + optional action callback)
// ============================================================================
interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  onAfterCopy?: () => void;
  className?: string;
}

export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied!",
  onAfterCopy,
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const reduced = useReducedMotion();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for older browsers
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    if (onAfterCopy) {
      setTimeout(onAfterCopy, 350);
    }
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.button
      type="button"
      onClick={handleCopy}
      whileTap={reduced ? undefined : { scale: 0.96 }}
      className={`min-h-[46px] px-4 rounded-xl font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
        copied
          ? "bg-emerald-600 text-white"
          : "bg-[#0A66C2] hover:bg-[#0855a1] text-white"
      } ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="copied"
            initial={reduced ? false : { scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            className="inline-flex items-center gap-1.5"
          >
            <CheckCircleBold size={16} />
            <span>{copiedLabel}</span>
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="inline-flex items-center gap-1.5"
          >
            <CopyLinear size={16} />
            <span>{label}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

// ============================================================================
// 4. LIVE ACTIVITY PILL (Interior.dev pattern: online / offline / syncing)
// ============================================================================
export function LiveActivityPill({
  isOnline,
  isSyncing,
  pendingCount = 0,
}: {
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount?: number;
}) {
  return (
    <motion.div
      layout
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border transition-colors ${
        !isOnline
          ? "bg-amber-100 text-amber-900 border-amber-300"
          : isSyncing
          ? "bg-zinc-900 text-[#f8dc6c] border-zinc-700"
          : "bg-emerald-50 text-emerald-800 border-emerald-200"
      }`}
    >
      <span
        className={`size-2 rounded-full ${
          !isOnline
            ? "bg-amber-500"
            : isSyncing
            ? "bg-[#f8dc6c] animate-ping"
            : "bg-emerald-500"
        }`}
      />
      <span>
        {!isOnline
          ? pendingCount > 0
            ? `Offline · ${pendingCount} queued`
            : "Offline Mode"
          : isSyncing
          ? "Syncing..."
          : "Live Sync"}
      </span>
    </motion.div>
  );
}

// ============================================================================
// 5. SPRING DRAWER / SHEET (Bottom sheet on mobile, centered modal on desktop)
// ============================================================================
interface SpringSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function SpringSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
}: SpringSheetProps) {
  useBodyScrollLock(open);
  const vp = useVisualViewport(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          role="dialog"
          aria-modal="true"
          onClick={onClose}
          style={
            vp
              ? { top: `${vp.offsetTop}px`, height: `${vp.height}px` }
              : { top: 0, bottom: 0 }
          }
          className="fixed left-0 right-0 z-[60] bg-black/65 backdrop-blur-xs flex items-end lg:items-center justify-center lg:p-6 overscroll-none touch-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg lg:max-w-2xl bg-white rounded-t-3xl lg:rounded-3xl max-h-[92%] flex flex-col overflow-hidden shadow-2xl border border-zinc-200/80 touch-auto"
          >
            {/* Mobile drag indicator */}
            <div className="lg:hidden flex justify-center pt-2.5 pb-1 shrink-0">
              <span className="w-10 h-1 rounded-full bg-zinc-300" />
            </div>

            <div className="px-5 py-3.5 border-b border-zinc-200/80 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-bold text-[#121212] truncate">{title}</h2>
                {subtitle && <p className="text-[11px] text-zinc-500 truncate">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="size-9 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-600 hover:text-black transition-colors cursor-pointer shrink-0"
              >
                <CloseCircleLinear size={20} />
              </button>
            </div>

            <div
              className="overflow-y-auto overscroll-contain touch-pan-y flex-1 p-5"
              style={{
                paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 1.25rem)",
                WebkitOverflowScrolling: "touch",
              }}
            >
              {children}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
