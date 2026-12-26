"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowRight, ArrowLeft, X } from "lucide-react";
import { TactileButton } from "@/components/ui/TactileButton";
import { SPRING_SNAPPY, MOTION_EASE } from "@/lib/motion";

interface TourStep {
  id: string;
  targetSelector: string | null;
  title: string;
  body: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    targetSelector: null,
    title: "Welcome to your Personal Game Hub",
    body: "No accounts, no logins, no clutter. Everything you track lives right here in your browser — built specifically around the games you actually play.",
  },
  {
    id: "add-game",
    targetSelector: '[data-tour="add-game"]',
    title: "Add Your First Game",
    body: "Start here anytime. Search the game database for instant cover art and platform info, or add any custom title in one click.",
  },
  {
    id: "pokemon",
    targetSelector: '[data-tour="nav-pokemon"]',
    title: "Pokémon Command Center",
    body: "Track Nuzlocke runs (Active Team, PC Box & Graveyard), log mainline games you've finished, and check type matchups or PokeAPI stats mid-run.",
  },
  {
    id: "export",
    targetSelector: '[data-tour="export-import"]',
    title: "Keep Your Progress Safe",
    body: "Since all data is stored locally in this browser, use Export / Backup anytime to save a .json copy of your entire hub — and Import to restore it anywhere.",
  },
];

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface OnboardingWalkthroughProps {
  open: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

export function OnboardingWalkthrough({
  open,
  onComplete,
  onSkip,
}: OnboardingWalkthroughProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const [viewport, setViewport] = useState({ w: 1200, h: 800 });

  const step = TOUR_STEPS[stepIndex];

  const measureTarget = useCallback(() => {
    if (typeof window === "undefined") return;
    setViewport({ w: window.innerWidth, h: window.innerHeight });
    if (!step.targetSelector) {
      setTargetRect(null);
      return;
    }
    const el = document.querySelector(step.targetSelector);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 6;
    setTargetRect({
      top: Math.max(4, r.top - pad),
      left: Math.max(4, r.left - pad),
      width: r.width + pad * 2,
      height: r.height + pad * 2,
    });
  }, [step.targetSelector]);

  useEffect(() => {
    if (!open) return;
    const raf = window.requestAnimationFrame(measureTarget);
    window.addEventListener("resize", measureTarget);
    window.addEventListener("scroll", measureTarget, true);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", measureTarget);
      window.removeEventListener("scroll", measureTarget, true);
    };
  }, [open, measureTarget]);

  if (!open) return null;

  const isLast = stepIndex === TOUR_STEPS.length - 1;

  // Compute responsive tooltip position
  const tooltipWidth = Math.min(360, viewport.w - 32);
  let tooltipTop = Math.max(24, viewport.h / 2 - 110);
  let tooltipLeft = Math.max(16, (viewport.w - tooltipWidth) / 2);

  if (targetRect) {
    const spaceBelow = viewport.h - (targetRect.top + targetRect.height);
    if (spaceBelow >= 210) {
      tooltipTop = targetRect.top + targetRect.height + 14;
    } else {
      tooltipTop = Math.max(16, targetRect.top - 205);
    }
    const desiredLeft =
      targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
    tooltipLeft = Math.min(
      Math.max(16, desiredLeft),
      viewport.w - tooltipWidth - 16
    );
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 pointer-events-auto">
        {/* Backdrop or Spotlight Cutout */}
        {targetRect ? (
          <motion.div
            key="spotlight"
            initial={false}
            animate={{
              top: targetRect.top,
              left: targetRect.left,
              width: targetRect.width,
              height: targetRect.height,
            }}
            transition={SPRING_SNAPPY}
            style={{
              boxShadow: "0 0 0 9999px rgba(4, 7, 15, 0.80)",
            }}
            className="fixed rounded-2xl border-2 border-sky-400/80 pointer-events-none"
          />
        ) : (
          <motion.div
            key="full-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: MOTION_EASE }}
            className="fixed inset-0 bg-[#04070f]/80 backdrop-blur-[2px]"
          />
        )}

        {/* Tooltip Card */}
        <motion.div
          key={step.id}
          initial={{ opacity: 0, y: 10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.96 }}
          transition={SPRING_SNAPPY}
          style={{
            top: tooltipTop,
            left: tooltipLeft,
            width: tooltipWidth,
          }}
          className="fixed rounded-2xl bg-[#0e1525] border border-sky-400/40 shadow-2xl shadow-black/80 p-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-sky-500/20 border border-sky-400/35 flex items-center justify-center text-sky-300 shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <span className="text-[11px] font-mono text-sky-300">
                Step {stepIndex + 1} of {TOUR_STEPS.length}
              </span>
            </div>
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              <span>Skip</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-base font-semibold text-slate-100">
              {step.title}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {step.body}
            </p>
          </div>

          <div className="flex items-center justify-between pt-1">
            {stepIndex > 0 ? (
              <TactileButton
                size="sm"
                variant="ghost"
                onClick={() => setStepIndex((i) => i - 1)}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </TactileButton>
            ) : (
              <div />
            )}

            <TactileButton
              size="sm"
              variant="primary"
              onClick={() => {
                if (isLast) {
                  onComplete();
                } else {
                  setStepIndex((i) => i + 1);
                }
              }}
            >
              <span>{isLast ? "Get Started" : "Next"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </TactileButton>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
