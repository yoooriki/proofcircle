"use client";

import { useReadContract, useReadContracts } from "wagmi";
import { ActionLauncher } from "@/components/ActionLauncher";
import { shortAddress } from "@/lib/format";
import { proofCircleAbi, proofCircleAddress } from "@/lib/proofCircle";

export function MembersView({ circleId }: { circleId: bigint }) {
  const circle = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "circles",
    args: [circleId],
  });
  const count = circle.data?.[4] ?? 0n;
  const indexes = Array.from(
    { length: Number(count) },
    (_, index) => BigInt(index),
  );
  const members = useReadContracts({
    contracts: indexes.map((index) => ({
      address: proofCircleAddress,
      abi: proofCircleAbi,
      functionName: "memberAt" as const,
      args: [circleId, index] as const,
    })),
    query: { enabled: indexes.length > 0 },
  });

  return (
    <section className="routePanel">
      <div className="routePanelHeader">
        <div><span className="sectionLabel">TRUST SET</span><h2>{count.toString()} Circle members</h2></div>
        <ActionLauncher action="member" circleId={circleId.toString()}>Add member</ActionLauncher>
      </div>
      <div className="memberTable">
        {members.data?.map((result, index) =>
          result.status === "success" ? (
            <a href={`/profile/${result.result}`} key={result.result}>
              <b>{result.result.slice(2, 4).toUpperCase()}</b>
              <span>{shortAddress(result.result)}</span>
              <small>{index === 0 ? "Circle owner" : "Verifier and contributor"}</small>
            </a>
          ) : null,
        )}
      </div>
    </section>
  );
}
