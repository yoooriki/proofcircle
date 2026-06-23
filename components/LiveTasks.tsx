"use client";

import { Check, Clock3, ExternalLink, LoaderCircle } from "lucide-react";
import { useEffect } from "react";
import { zeroAddress } from "viem";
import { useAccount, useReadContract, useReadContracts } from "wagmi";
import {
  isContractConfigured,
  proofCircleAbi,
  proofCircleAddress,
} from "@/lib/proofCircle";
import { decodeMetadata } from "@/lib/metadata";

const states = [
  { label: "Open", tone: "green" },
  { label: "In progress", tone: "orange" },
  { label: "In review", tone: "violet" },
  { label: "Completed", tone: "green" },
  { label: "Cancelled", tone: "muted" },
] as const;

function shortAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

function titleFromURI(uri: string, taskId: bigint) {
  const metadata = decodeMetadata(uri);
  if (metadata) return metadata.name;
  if (!uri || uri === "ipfs://") return `Task #${taskId}`;
  const tail = uri.split("/").filter(Boolean).at(-1) ?? "";
  const readable = decodeURIComponent(tail)
    .replace(/\.(json|md)$/i, "")
    .replace(/[-_]+/g, " ")
    .trim();
  return readable || `Task #${taskId}`;
}

function proofLink(uri: string) {
  if (uri.startsWith("ipfs://")) {
    return `https://ipfs.io/ipfs/${uri.slice("ipfs://".length)}`;
  }
  if (uri.startsWith("https://") || uri.startsWith("http://")) return uri;
  return null;
}

function openAction(action: string, taskId: bigint) {
  window.dispatchEvent(
    new CustomEvent("proofcircle:action", {
      detail: { action, taskId: taskId.toString() },
    }),
  );
  document
    .getElementById("onchain-actions")
    ?.scrollIntoView({ behavior: "smooth", block: "center" });
}

export function LiveTasks({ circleId }: { circleId?: bigint }) {
  const { address, isConnected } = useAccount();
  const taskCount = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "taskCount",
    query: { enabled: isContractConfigured },
  });

  const taskIds = Array.from(
    { length: Math.min(Number(taskCount.data ?? 0n), circleId ? 50 : 5) },
    (_, index) => (taskCount.data ?? 0n) - BigInt(index),
  );
  const tasks = useReadContracts({
    contracts: taskIds.map((taskId) => ({
      address: proofCircleAddress,
      abi: proofCircleAbi,
      functionName: "tasks" as const,
      args: [taskId] as const,
    })),
    query: { enabled: isContractConfigured && taskIds.length > 0 },
  });

  useEffect(() => {
    const refresh = () => {
      void taskCount.refetch();
      void tasks.refetch();
    };
    window.addEventListener("proofcircle:confirmed", refresh);
    return () => window.removeEventListener("proofcircle:confirmed", refresh);
  }, [taskCount, tasks]);

  if (!isContractConfigured) {
    return (
      <div className="emptyTasks">
        <span>Demo mode</span>
        <p>Deploy the contract to replace this panel with live Arbitrum tasks.</p>
      </div>
    );
  }

  if (taskCount.isLoading || tasks.isLoading) {
    return (
      <div className="emptyTasks loadingTasks">
        <LoaderCircle className="spinner" size={18} />
        Reading Arbitrum Sepolia…
      </div>
    );
  }

  if (taskIds.length === 0) {
    return (
      <div className="emptyTasks">
        <span>No tasks yet</span>
        <p>Create the first task from the protocol panel above.</p>
      </div>
    );
  }

  return (
    <div className="taskList">
      {tasks.data?.map((result, index) => {
        if (result.status !== "success") return null;
        const taskId = taskIds[index];
        const [
          circleId,
          creator,
          contributor,
          reward,
          state,
          metadataURI,
          proofURI,
          verificationCount,
        ] = result.result;
        if (circleId && result.result[0] !== circleId) return null;
        const status = states[Number(state)] ?? states[0];
        const metadata = decodeMetadata(metadataURI);
        const resolvedProof = proofLink(proofURI);
        const isCreator =
          address?.toLowerCase() === creator.toLowerCase();
        const isContributor =
          contributor !== zeroAddress &&
          address?.toLowerCase() === contributor.toLowerCase();

        return (
          <article className="task liveTask" key={taskId.toString()}>
            <div className={`taskIcon ${status.tone}`}><Check size={17} /></div>
            <div className="taskMain">
              <h3>{titleFromURI(metadataURI, taskId)}</h3>
              {metadata?.description && (
                <p className="taskDescription">{metadata.description}</p>
              )}
              <div>
                <span>{metadata?.category ?? `Circle #${circleId.toString()}`}</span>
                <i />
                {contributor === zeroAddress
                  ? `by ${shortAddress(creator)}`
                  : shortAddress(contributor)}
                {Number(verificationCount) > 0 && (
                  <>
                    <i />
                    {verificationCount.toString()} verification{verificationCount === 1 ? "" : "s"}
                  </>
                )}
              </div>
              <div className="taskCardActions">
                {Number(state) === 0 && (
                  <button
                    disabled={!isConnected}
                    onClick={() => openAction("claim", taskId)}
                  >
                    Claim
                  </button>
                )}
                {Number(state) === 0 && isCreator && (
                  <button
                    className="quietAction"
                    onClick={() => openAction("cancel", taskId)}
                  >
                    Cancel
                  </button>
                )}
                {Number(state) === 1 && isContributor && (
                  <button onClick={() => openAction("submit", taskId)}>
                    Submit proof
                  </button>
                )}
                {Number(state) === 2 && (
                  <button
                    disabled={!isConnected || isContributor}
                    onClick={() => openAction("verify", taskId)}
                  >
                    Verify
                  </button>
                )}
                {resolvedProof && (
                  <a href={resolvedProof} target="_blank" rel="noreferrer">
                    Proof <ExternalLink size={11} />
                  </a>
                )}
              </div>
            </div>
            <div className="taskMeta">
              <strong>{reward > 0n ? "Reward escrowed" : "Open contribution"}</strong>
              <span className={`status ${status.tone}`}>
                {Number(state) === 2 && <Clock3 size={12} />}
                {status.label}
              </span>
            </div>
          </article>
        );
      })}
    </div>
  );
}
