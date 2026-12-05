"use client";

import React, { useState } from "react";
import { Lock, UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface SubmitDeliverableModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    deliverableUrlOrContent: string;
    secretNote?: string;
  }) => Promise<void>;
}

export function SubmitDeliverableModal({
  open,
  onClose,
  onSubmit,
}: SubmitDeliverableModalProps) {
  const [content, setContent] = useState("");
  const [secretNote, setSecretNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError("Provide a deliverable link, archive URL, or secret payload.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        deliverableUrlOrContent: content.trim(),
        secretNote: secretNote.trim() || undefined,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to encrypt & submit."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-deliverable-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#1E2530] bg-[#11151C] p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#1E2530] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#38BDF8]/15 text-[#38BDF8]">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="submit-deliverable-title"
                className="text-base font-semibold text-[#F8FAFC]"
              >
                Encrypt & Submit Deliverable
              </h2>
              <p className="text-xs text-[#94A3B8]">
                AES-256-GCM encrypted in-browser; SHA-256 hash committed on-chain.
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
          <Input
            label="Deliverable URL or Repository Release"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="https://github.com/org/repo/releases/tag/v1.0.0"
            mono
            hint="This payload is encrypted locally before pinning to IPFS."
          />

          <div className="space-y-1.5">
            <label
              htmlFor="secret-note"
              className="block text-xs font-medium uppercase tracking-wider text-[#94A3B8]"
            >
              Access Credentials / Decryption Instructions (Optional)
            </label>
            <textarea
              id="secret-note"
              rows={3}
              value={secretNote}
              onChange={(e) => setSecretNote(e.target.value)}
              placeholder="Private archive password, API token, or deployment handoff notes..."
              className="w-full rounded-lg border border-[#1E2530] bg-[#090B0E] px-3.5 py-2.5 font-mono text-xs text-[#F8FAFC] placeholder-[#64748B] focus:border-[#38BDF8] focus:outline-none focus:ring-1 focus:ring-[#38BDF8]"
            />
          </div>

          {error && (
            <p className="text-xs text-[#EF4444]">{error}</p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              <UploadCloud className="h-4 w-4" />
              Encrypt & Commit On-Chain
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
