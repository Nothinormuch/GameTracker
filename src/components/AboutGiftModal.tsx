"use client";

import React from "react";
import { Heart } from "lucide-react";
import { Modal } from "@/components/ui/Modal";

interface AboutGiftModalProps {
  open: boolean;
  onClose: () => void;
}

export function AboutGiftModal({ open, onClose }: AboutGiftModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="A quick note"
      subtitle="Birthday 2026"
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
        <p>
          Happy Birthday, Adarsh.
        </p>
        <p className="text-slate-400">
          I&apos;m sorry that this is what I could put together for you this
          year. I&apos;m working hard on being able to give you much more in the
          future — until then, I wanted to build something genuinely useful that
          fits the games you actually play.
        </p>
        <p className="text-slate-400">
          No accounts, no clutter — just your space to track runs, stats, and
          whatever you&apos;re grinding next.
        </p>
        <div className="pt-2 flex items-center gap-1.5 text-xs text-slate-500">
          <Heart className="w-3.5 h-3.5 text-rose-400/80" />
          <span>Made for you, 2026</span>
        </div>
      </div>
    </Modal>
  );
}
