export interface DeliverableMetadataEntry {
  escrowId: string;
  deliverableHash: string;
  stagingUrl?: string;
  releaseNotes?: string;
  revisionRequests: Array<{
    notes: string;
    requestedAt: number;
  }>;
  timeline: Array<{
    type: "submitted" | "revision_requested";
    timestamp: number;
    notes?: string;
    stagingUrl?: string;
  }>;
}

const STORAGE_KEY = "stratasurge_deliverable_metadata_v1";

type MetadataMap = Record<string, DeliverableMetadataEntry>;

function storageKey(escrowId: string, deliverableHash: string) {
  return `${escrowId}:${deliverableHash}`;
}

function readStore(): MetadataMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as MetadataMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeStore(store: MetadataMap) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Metadata is an optional client-side layer; storage failures are non-fatal.
  }
}

export function getDeliverableMetadata(
  escrowId: string,
  deliverableHash: string
): DeliverableMetadataEntry | null {
  return readStore()[storageKey(escrowId, deliverableHash)] ?? null;
}

export function saveDeliverableSubmissionMetadata(input: {
  escrowId: string;
  deliverableHash: string;
  stagingUrl?: string;
  releaseNotes?: string;
}) {
  const store = readStore();
  const key = storageKey(input.escrowId, input.deliverableHash);
  const existing = store[key];
  const timestamp = Math.floor(Date.now() / 1000);
  const entry: DeliverableMetadataEntry = {
    escrowId: input.escrowId,
    deliverableHash: input.deliverableHash,
    stagingUrl: input.stagingUrl?.trim() || undefined,
    releaseNotes: input.releaseNotes?.trim() || undefined,
    revisionRequests: existing?.revisionRequests ?? [],
    timeline: [
      ...(existing?.timeline ?? []),
      {
        type: "submitted",
        timestamp,
        stagingUrl: input.stagingUrl?.trim() || undefined,
      },
    ],
  };
  store[key] = entry;
  writeStore(store);
  return entry;
}

export function requestDeliverableModifications(input: {
  escrowId: string;
  deliverableHash: string;
  notes: string;
}) {
  const store = readStore();
  const key = storageKey(input.escrowId, input.deliverableHash);
  const existing = store[key];
  const timestamp = Math.floor(Date.now() / 1000);
  const entry: DeliverableMetadataEntry = {
    escrowId: input.escrowId,
    deliverableHash: input.deliverableHash,
    stagingUrl: existing?.stagingUrl,
    releaseNotes: existing?.releaseNotes,
    revisionRequests: [
      ...(existing?.revisionRequests ?? []),
      { notes: input.notes.trim(), requestedAt: timestamp },
    ],
    timeline: [
      ...(existing?.timeline ?? []),
      { type: "revision_requested", timestamp, notes: input.notes.trim() },
    ],
  };
  store[key] = entry;
  writeStore(store);
  return entry;
}

export function getLatestDeliverableMetadata(escrowId: string) {
  const store = readStore();
  const entries = Object.values(store).filter((entry) => entry.escrowId === escrowId);
  return entries.sort((a, b) => {
    const aTime = a.timeline.at(-1)?.timestamp ?? 0;
    const bTime = b.timeline.at(-1)?.timestamp ?? 0;
    return bTime - aTime;
  })[0] ?? null;
}
