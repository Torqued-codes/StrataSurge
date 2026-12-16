"use client";

import React, { useState } from "react";
import { ClipboardEdit, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface RequestModificationsModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (notes: string) => Promise<void>;
}

export function RequestModificationsModal({
  open,
  onClose,
  onSubmit,
}: RequestModificationsModalProps) {
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = notes.trim();
    if (!trimmed) {
      setError("Enter the specific changes the Provider should make.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(trimmed);
      setNotes("");
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Failed to request modifications.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B3D91]/35 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modifications-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#3BA7F2]/35 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#3BA7F2]/20 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8F6FF] text-[#3BA7F2]">
              <ClipboardEdit className="h-4 w-4" />
            </div>
            <div>
              <h2 id="request-modifications-title" className="text-base font-semibold text-[#0B3D91]">
                Request Modifications
              </h2>
              <p className="text-xs text-[#476C9B]">
                Keep the vault funded and send the Provider back to submission.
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
          <div className="space-y-1.5">
            <label
              htmlFor="revision-notes"
              className="block text-xs font-semibold uppercase tracking-wider text-[#0B3D91]/80"
            >
              Revision Notes
            </label>
            <textarea
              id="revision-notes"
              rows={5}
              required
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Example: Fix the webhook retry behavior, add idempotency coverage, and update the staging checklist..."
              className="w-full rounded-lg border border-[#3BA7F2]/35 bg-white px-3.5 py-2.5 text-sm text-[#0B3D91] placeholder-[#476C9B]/60 focus:border-[#3BA7F2] focus:outline-none focus:ring-2 focus:ring-[#3BA7F2]/25"
            />
          </div>

          {error && <p className="text-xs text-[#DC2626]">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              <ClipboardEdit className="h-4 w-4" />
              Request Modifications
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
