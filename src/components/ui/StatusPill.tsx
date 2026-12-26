"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, CheckCircle2, Clock, XCircle } from "lucide-react";
import type { GameStatus } from "@/types/hub";
import { SPRING_SNAPPY } from "@/lib/motion";

export const STATUS_ORDER: GameStatus[] = [
  "playing",
  "completed",
  "backlog",
  "dropped",
];

export const STATUS_META: Record<
  GameStatus,
  {
    label: string;
    classes: string;
    dotClass: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  playing: {
    label: "Playing",
    classes:
      "bg-emerald-500/15 text-emerald-300 border-emerald-400/35 hover:bg-emerald-500/25",
    dotClass: "bg-emerald-400",
    Icon: Play,
  },
  completed: {
    label: "Completed",
    classes:
      "bg-sky-500/15 text-sky-300 border-sky-400/35 hover:bg-sky-500/25",
    dotClass: "bg-sky-400",
    Icon: CheckCircle2,
  },
  backlog: {
    label: "Backlog",
    classes:
      "bg-amber-500/15 text-amber-300 border-amber-400/35 hover:bg-amber-500/25",
    dotClass: "bg-amber-400",
    Icon: Clock,
  },
  dropped: {
    label: "Dropped",
    classes:
      "bg-rose-500/15 text-rose-300 border-rose-400/35 hover:bg-rose-500/25",
    dotClass: "bg-rose-400",
    Icon: XCircle,
  },
};

interface StatusPillProps {
  status: GameStatus | null;
  onCycle: (nextStatus: GameStatus) => void;
  title?: string;
}

export function StatusPill({ status, onCycle, title }: StatusPillProps) {
  const meta = status ? STATUS_META[status] : null;
  const Icon = meta?.Icon ?? Clock;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!status) {
      onCycle("playing");
      return;
    }
    const idx = STATUS_ORDER.indexOf(status);
    const next = STATUS_ORDER[(idx + 1) % STATUS_ORDER.length];
    onCycle(next);
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.92 }}
      transition={SPRING_SNAPPY}
      title={title ?? "Click to cycle status"}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer select-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
        meta
          ? meta.classes
          : "bg-slate-800/70 text-slate-400 border-slate-700/70 hover:text-slate-200 hover:border-slate-500/70"
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={status ?? "unset"}
          initial={{ opacity: 0, y: -4, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4, scale: 0.85 }}
          transition={{ duration: 0.14 }}
          className="inline-flex items-center gap-1.5"
        >
          <Icon className="w-3 h-3 shrink-0" />
          <span>{meta ? meta.label : "Set status"}</span>
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
