export type ProofCircleMetadata = {
  name: string;
  description?: string;
  category?: string;
};

export function encodeMetadata(metadata: ProofCircleMetadata) {
  return `data:application/json,${encodeURIComponent(JSON.stringify(metadata))}`;
}

export function decodeMetadata(uri: string): ProofCircleMetadata | null {
  if (!uri.startsWith("data:application/json,")) return null;

  try {
    const json = decodeURIComponent(uri.slice("data:application/json,".length));
    const parsed = JSON.parse(json) as Partial<ProofCircleMetadata>;
    if (typeof parsed.name !== "string" || !parsed.name.trim()) return null;
    return {
      name: parsed.name,
      description:
        typeof parsed.description === "string" ? parsed.description : undefined,
      category:
        typeof parsed.category === "string" ? parsed.category : undefined,
    };
  } catch {
    return null;
  }
}
