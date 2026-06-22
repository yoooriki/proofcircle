"use client";

import { useAccount, useReadContract } from "wagmi";
import {
  isContractConfigured,
  proofCircleAbi,
  proofCircleAddress,
} from "@/lib/proofCircle";

export function ReputationCard() {
  const { address, isConnected } = useAccount();
  const attestations = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "attestationCount",
    args: address ? [address] : undefined,
    query: { enabled: isContractConfigured && Boolean(address) },
  });
  const reputation = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "reputation",
    args: address ? [address] : undefined,
    query: { enabled: isContractConfigured && Boolean(address) },
  });

  const proofCount = Number(attestations.data ?? 0n);
  const score = reputation.data ?? 0n;

  return (
    <div className="reputationCard">
      <div className="orbit orbitOne" />
      <div className="orbit orbitTwo" />
      <div className="score">
        <span>YOUR PROOF SCORE</span>
        <strong>{isConnected && isContractConfigured ? score.toString() : "—"}</strong>
        <small>
          {isConnected
            ? "100 points per proof"
            : "Connect to view"}
        </small>
      </div>
      <div className="floatingTag tagOne">
        {isConnected && isContractConfigured
          ? `${proofCount} attestation${proofCount === 1 ? "" : "s"}`
          : "portable proofs"}
      </div>
      <div className="floatingTag tagTwo">Arbitrum</div>
    </div>
  );
}
