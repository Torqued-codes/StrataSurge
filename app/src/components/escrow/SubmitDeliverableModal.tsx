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
    stagingUrl?: string;
    releaseNotes?: string;
  }) => Promise<void>;
}

export function SubmitDeliverableModal({
  open,
  onClose,
  onSubmit,
}: SubmitDeliverableModalProps) {
  const [content, setContent] = useState("");
  const [secretNote, setSecretNote] = useState("");
  const [stagingUrl, setStagingUrl] = useState("");
  const [releaseNotes, setReleaseNotes] = useState("");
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
        stagingUrl: stagingUrl.trim() || undefined,
        releaseNotes: releaseNotes.trim() || undefined,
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090B0A] p-4 backdrop-blur-sm" style={{ backgroundImage: "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize: "32px 32px" }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-deliverable-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-[#3BA7F2]/35 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#3BA7F2]/20 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8F6FF] text-[#3BA7F2]">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="submit-deliverable-title"
                className="text-base font-semibold text-[#0B3D91]"
              >
                Encrypt & Submit Deliverable
              </h2>
              <p className="text-xs text-[#476C9B]">
                AES-256-GCM encrypted in-browser; SHA-256 hash committed on-chain.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#476C9B] hover:bg-[#E8F6FF] hover:text-[#0B3D91] cursor-pointer"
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

          <Input
            label="Staging / Preview URL (Optional)"
            value={stagingUrl}
            onChange={(e) => setStagingUrl(e.target.value)}
            placeholder="https://staging.example.com/escrow-1001"
            mono
            hint="Give the Client a live test environment to verify before unlock."
          />

          <div className="space-y-1.5">
            <label
              htmlFor="release-notes"
              className="block text-xs font-semibold uppercase tracking-wider text-[#0B3D91]/80"
            >
              Release Notes / Test Checklist (Optional)
            </label>
            <textarea
              id="release-notes"
              rows={4}
              value={releaseNotes}
              onChange={(e) => setReleaseNotes(e.target.value)}
              placeholder="List completed acceptance criteria, test steps, known limitations, and release notes..."
              className="w-full rounded-lg border border-[#3BA7F2]/35 bg-white px-3.5 py-2.5 text-xs text-[#0B3D91] placeholder-[#476C9B]/60 focus:border-[#3BA7F2] focus:outline-none focus:ring-2 focus:ring-[#3BA7F2]/25"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="secret-note"
              className="block text-xs font-semibold uppercase tracking-wider text-[#0B3D91]/80"
            >
              Access Credentials / Decryption Instructions (Optional)
            </label>
            <textarea
              id="secret-note"
              rows={3}
              value={secretNote}
              onChange={(e) => setSecretNote(e.target.value)}
              placeholder="Private archive password, API token, or deployment handoff notes..."
              className="w-full rounded-lg border border-[#3BA7F2]/35 bg-white px-3.5 py-2.5 font-mono text-xs text-[#0B3D91] placeholder-[#476C9B]/60 focus:border-[#3BA7F2] focus:outline-none focus:ring-2 focus:ring-[#3BA7F2]/25"
            />
          </div>

          {error && <p className="text-xs text-[#DC2626]">{error}</p>}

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
