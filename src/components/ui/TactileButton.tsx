"use client";

import React, { useState } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { SPRING_SNAPPY } from "@/lib/motion";

interface Ripple {
  id: number;
  x: number;
  y: number;
}

interface TactileButtonProps extends HTMLMotionProps<"button"> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "emerald";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<TactileButtonProps["variant"]>, string> = {
  primary:
    "bg-sky-500/20 text-sky-200 border border-sky-400/35 hover:bg-sky-500/30 hover:border-sky-400/60 shadow-[0_0_20px_-6px_rgba(56,189,248,0.45)]",
  secondary:
    "bg-[#151f33] text-slate-200 border border-slate-700/70 hover:bg-[#1c2842] hover:border-slate-500/60",
  ghost:
    "bg-transparent text-slate-300 border border-transparent hover:bg-slate-800/60 hover:text-slate-100",
  danger:
    "bg-rose-500/15 text-rose-300 border border-rose-500/35 hover:bg-rose-500/25 hover:border-rose-400/60",
  emerald:
    "bg-emerald-500/20 text-emerald-200 border border-emerald-400/35 hover:bg-emerald-500/30 hover:border-emerald-400/60 shadow-[0_0_20px_-6px_rgba(52,211,153,0.4)]",
};

const SIZE_CLASSES: Record<NonNullable<TactileButtonProps["size"]>, string> = {
  sm: "px-2.5 py-1.5 text-xs gap-1.5 rounded-lg",
  md: "px-3.5 py-2 text-sm gap-2 rounded-xl",
  lg: "px-5 py-2.5 text-sm gap-2 rounded-xl",
};

export function TactileButton({
  variant = "secondary",
  size = "md",
  className = "",
  onClick,
  children,
  disabled,
  ...rest
}: TactileButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 540);
    onClick?.(e);
  };

  return (
    <motion.button
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={SPRING_SNAPPY}
      onClick={handleClick}
      disabled={disabled}
      className={`relative overflow-hidden inline-flex items-center justify-center font-medium transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 disabled:opacity-45 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          style={{ left: r.x, top: r.y, width: 90, height: 90 }}
          className="pointer-events-none absolute rounded-full bg-white/25 animate-hub-ripple"
        />
      ))}
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {children}
      </span>
    </motion.button>
  );
}
