import { decodeMetadata } from "@/lib/metadata";

export function shortAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export function metadataTitle(uri: string, fallback: string) {
  const metadata = decodeMetadata(uri);
  if (metadata?.name) return metadata.name;
  if (!uri) return fallback;
  const tail = uri.split("/").filter(Boolean).at(-1);
  return tail ? decodeURIComponent(tail).replace(/[-_]+/g, " ") : fallback;
}

export function proofHref(uri: string) {
  if (uri.startsWith("ipfs://")) {
    return `https://ipfs.io/ipfs/${uri.slice("ipfs://".length)}`;
  }
  return /^https?:\/\//.test(uri) ? uri : null;
}
