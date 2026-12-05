"use client";

import React, { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface DisputeModalProps {
  open: boolean;
  onClose: () => void;
  onRaiseDispute: (reason: string) => Promise<void>;
}

export function DisputeModal({
  open,
  onClose,
  onRaiseDispute,
}: DisputeModalProps) {
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onRaiseDispute(reason);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dispute-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#F59E0B]/40 bg-[#11151C] p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#1E2530] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F59E0B]/15 text-[#F59E0B]">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="dispute-modal-title"
                className="text-base font-semibold text-[#F8FAFC]"
              >
                Freeze Vault & Raise Dispute
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Escrow funds remain locked until Arbitrator resolution.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#64748B] hover:bg-[#161B24] hover:text-[#F8FAFC] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="dispute-reason"
              className="block text-xs font-medium uppercase tracking-wider text-[#94A3B8]"
            >
              Evidence & Dispute Summary
            </label>
            <textarea
              id="dispute-reason"
              rows={4}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe the milestone discrepancy or failed acceptance criteria..."
              className="w-full rounded-lg border border-[#1E2530] bg-[#090B0E] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#F59E0B] focus:outline-none focus:ring-1 focus:ring-[#F59E0B]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={submitting}>
              Freeze Vault & Escalate
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
