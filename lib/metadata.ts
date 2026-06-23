export type ProofCircleMetadata = {
  name: string;
  title?: string;
  description?: string;
  category?: string;
  tags?: string[];
  skills?: string[];
  deadline?: string;
  proofType?: string;
};

export function encodeMetadata(metadata: ProofCircleMetadata) {
  return `data:application/json,${encodeURIComponent(JSON.stringify(metadata))}`;
}

export function decodeMetadata(uri: string): ProofCircleMetadata | null {
  if (!uri.startsWith("data:application/json,")) return null;

  try {
    const json = decodeURIComponent(uri.slice("data:application/json,".length));
    const parsed = JSON.parse(json) as Partial<ProofCircleMetadata>;
    const name =
      typeof parsed.name === "string"
        ? parsed.name
        : typeof parsed.title === "string"
          ? parsed.title
          : "";
    if (!name.trim()) return null;
    return {
      name,
      title: typeof parsed.title === "string" ? parsed.title : undefined,
      description:
        typeof parsed.description === "string" ? parsed.description : undefined,
      category:
        typeof parsed.category === "string" ? parsed.category : undefined,
      tags: Array.isArray(parsed.tags)
        ? parsed.tags.filter((item): item is string => typeof item === "string")
        : undefined,
      skills: Array.isArray(parsed.skills)
        ? parsed.skills.filter((item): item is string => typeof item === "string")
        : undefined,
      deadline:
        typeof parsed.deadline === "string" ? parsed.deadline : undefined,
      proofType:
        typeof parsed.proofType === "string" ? parsed.proofType : undefined,
    };
  } catch {
    return null;
  }
}

export const encodeInlineMetadata = encodeMetadata;
export const decodeInlineMetadata = decodeMetadata;

export function getDisplayTitle(uri: string, fallback: string) {
  const metadata = decodeMetadata(uri);
  if (metadata?.name) return metadata.name;
  if (!uri) return fallback;
  if (!uri.includes("://") && !uri.startsWith("data:")) return uri;
  const tail = uri.split("/").filter(Boolean).at(-1);
  return tail ? decodeURIComponent(tail).replace(/[-_]+/g, " ") : fallback;
}

export function parseMetadataURI(uri: string) {
  const inline = decodeMetadata(uri);
  if (inline) return { ...inline, source: "inline" as const };
  if (/^https?:\/\//.test(uri)) {
    return { name: getDisplayTitle(uri, "Remote metadata"), source: "http" as const, uri };
  }
  if (uri.startsWith("ipfs://")) {
    return { name: getDisplayTitle(uri, "IPFS metadata"), source: "ipfs" as const, uri };
  }
  return { name: uri || "Untitled", source: "plain" as const };
}
