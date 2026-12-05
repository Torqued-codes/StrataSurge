"use client";

import React, { useState } from "react";
import { Unlock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatUsdc } from "@/lib/constants";

interface ApproveUnlockButtonProps {
  amountRaw: number;
  disabled?: boolean;
  onApprove: () => Promise<void>;
}

export function ApproveUnlockButton({
  amountRaw,
  disabled = false,
  onApprove,
}: ApproveUnlockButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      await onApprove();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="primary"
      size="lg"
      disabled={disabled}
      loading={loading}
      onClick={handleClick}
      className="w-full"
    >
      <Unlock className="h-4 w-4" />
      Approve & Atomically Unlock ({formatUsdc(amountRaw)} USDC)
    </Button>
  );
}
