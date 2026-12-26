"use client";

import React, { useRef, useState } from "react";
import { Download, Upload, ShieldCheck, AlertTriangle, RotateCcw } from "lucide-react";
import type { GameHubData } from "@/types/hub";
import { validateAndParseImport } from "@/lib/storage";
import { Modal } from "@/components/ui/Modal";
import { TactileButton } from "@/components/ui/TactileButton";

interface DataSafetyModalProps {
  open: boolean;
  onClose: () => void;
  data: GameHubData;
  onExport: () => void;
  onImportConfirm: (imported: GameHubData) => void;
  onResetToDefaults: () => void;
}

export function DataSafetyModal({
  open,
  onClose,
  data,
  onExport,
  onImportConfirm,
  onResetToDefaults,
}: DataSafetyModalProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [pendingImport, setPendingImport] = useState<GameHubData | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setPendingImport(null);
    try {
      const text = await file.text();
      const parsed = validateAndParseImport(text);
      setPendingImport(parsed);
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : "Could not read backup file."
      );
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        setPendingImport(null);
        setImportError(null);
        setConfirmReset(false);
        onClose();
      }}
      title="Data Backup & Storage"
      subtitle="All progress lives in your browser's localStorage. Export anytime for safekeeping."
    >
      <div className="space-y-5">
        {/* Status Summary */}
        <div className="rounded-xl bg-[#070b14] border border-slate-800 p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="text-xs text-slate-300">
              <div>
                Last exported:{" "}
                <strong className="text-slate-100">
                  {data.settings.lastExportAt
                    ? new Date(data.settings.lastExportAt).toLocaleString()
                    : "Never"}
                </strong>
              </div>
              <div className="text-slate-500 mt-0.5">
                {data.games.filter((g) => g.status !== null).length} games ·{" "}
                {data.fpsMatchLogs.length} FPS matches ·{" "}
                {data.pokemonRuns.length} Pokémon runs
              </div>
            </div>
          </div>
        </div>

        {/* Export & Import Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <TactileButton variant="primary" size="lg" onClick={onExport}>
            <Download className="w-4 h-4" />
            <span>Export JSON Backup</span>
          </TactileButton>

          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFilePick}
            className="hidden"
          />
          <TactileButton
            variant="secondary"
            size="lg"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="w-4 h-4" />
            <span>Import JSON Backup</span>
          </TactileButton>
        </div>

        {importError && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-400/30 p-3 text-xs text-rose-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{importError}</span>
          </div>
        )}

        {/* Import Confirmation Step */}
        {pendingImport && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-400/35 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-100 space-y-1">
                <p className="font-semibold">
                  Confirm Restore from Backup?
                </p>
                <p className="text-amber-200/80">
                  This will replace your current browser data with{" "}
                  <strong>{pendingImport.games.length} games</strong>,{" "}
                  <strong>{pendingImport.fpsMatchLogs.length} FPS logs</strong>, and{" "}
                  <strong>{pendingImport.simulatorProgress.length} simulators</strong>{" "}
                  (exported {new Date(pendingImport.exportedAt).toLocaleDateString()}).
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <TactileButton
                variant="emerald"
                size="sm"
                onClick={() => {
                  onImportConfirm(pendingImport);
                  setPendingImport(null);
                  onClose();
                }}
              >
                Confirm &amp; Restore
              </TactileButton>
              <TactileButton
                variant="ghost"
                size="sm"
                onClick={() => setPendingImport(null)}
              >
                Cancel
              </TactileButton>
            </div>
          </div>
        )}

        {/* Reset Option */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-rose-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset all data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-300">
                Reset all local data?
              </span>
              <TactileButton
                variant="danger"
                size="sm"
                onClick={() => {
                  onResetToDefaults();
                  setConfirmReset(false);
                  onClose();
                }}
              >
                Yes, Reset
              </TactileButton>
              <TactileButton
                variant="ghost"
                size="sm"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </TactileButton>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
