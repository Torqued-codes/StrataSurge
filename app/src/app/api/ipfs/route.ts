import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      escrowPublicKey?: string;
      encryptedPayload?: string;
    };

    if (!body.encryptedPayload) {
      return NextResponse.json(
        { error: "encryptedPayload is required" },
        { status: 400 }
      );
    }

    const digest = createHash("sha256")
      .update(body.encryptedPayload)
      .digest("hex");

    // Deterministic IPFS-style CIDv1 base32 representation for local/devnet simulation
    const cid = `bafybei${digest.slice(0, 44)}`;

    return NextResponse.json({
      cid,
      sha256Hex: digest,
      escrowPublicKey: body.escrowPublicKey ?? null,
      pinnedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }
}
