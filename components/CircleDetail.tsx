"use client";

import Link from "next/link";
import { Coins, ShieldCheck, Users } from "lucide-react";
import { formatUnits, zeroAddress } from "viem";
import { useReadContract, useReadContracts } from "wagmi";
import { decodeMetadata } from "@/lib/metadata";
import { shortAddress } from "@/lib/format";
import {
  erc20Abi,
  proofCircleAbi,
  proofCircleAddress,
} from "@/lib/proofCircle";
import { ActionLauncher } from "@/components/ActionLauncher";
import { LiveTasks } from "@/components/LiveTasks";

export function CircleDetail({ circleId }: { circleId: bigint }) {
  const circle = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "circles",
    args: [circleId],
  });
  const [owner, rewardToken, metadataURI, threshold, memberCount] =
    circle.data ?? [zeroAddress, zeroAddress, "", 0, 0n];
  const metadata = decodeMetadata(metadataURI);
  const treasury = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "treasuryBalance",
    args: [circleId],
  });
  const decimals = useReadContract({
    address: rewardToken,
    abi: erc20Abi,
    functionName: "decimals",
    query: { enabled: rewardToken !== zeroAddress },
  });
  const symbol = useReadContract({
    address: rewardToken,
    abi: erc20Abi,
    functionName: "symbol",
    query: { enabled: rewardToken !== zeroAddress },
  });
  const memberIndexes = Array.from(
    { length: Math.min(Number(memberCount), 20) },
    (_, index) => BigInt(index),
  );
  const members = useReadContracts({
    contracts: memberIndexes.map((index) => ({
      address: proofCircleAddress,
      abi: proofCircleAbi,
      functionName: "memberAt" as const,
      args: [circleId, index] as const,
    })),
    query: { enabled: memberIndexes.length > 0 },
  });

  if (circle.isLoading) return <div className="routeEmpty">Loading Circle…</div>;

  return (
    <>
      <section className="detailHero">
        <div className="detailAvatar">
          {(metadata?.name ?? `C${circleId}`).slice(0, 2).toUpperCase()}
        </div>
        <div>
          <span className="sectionLabel">CIRCLE #{circleId.toString()}</span>
          <h2>{metadata?.name ?? `Circle #${circleId}`}</h2>
          <p>{metadata?.description ?? "Onchain collaboration community."}</p>
          <small>Owner {shortAddress(owner)}</small>
        </div>
        <div className="detailActions">
          <ActionLauncher action="member" circleId={circleId.toString()}>Add member</ActionLauncher>
          <ActionLauncher action="task" circleId={circleId.toString()}>Create task</ActionLauncher>
        </div>
      </section>

      <section className="routePanel">
        <div className="routePanelHeader">
          <div><span className="sectionLabel">LATEST WORK</span><h2>Tasks in this Circle</h2></div>
        </div>
        <LiveTasks circleId={circleId} />
      </section>

      <section className="statsGrid">
        <article><Users /><span>Members</span><strong>{memberCount.toString()}</strong></article>
        <article><ShieldCheck /><span>Threshold</span><strong>{threshold.toString()}</strong></article>
        <article>
          <Coins />
          <span>Treasury</span>
          <strong>
            {formatUnits(treasury.data ?? 0n, Number(decimals.data ?? 18))}{" "}
            {symbol.data ?? ""}
          </strong>
        </article>
      </section>

      <section className="routePanel">
        <div className="routePanelHeader">
          <div><span className="sectionLabel">MEMBERS</span><h2>Circle trust set</h2></div>
          <Link href={`/circles/${circleId}/members`}>Manage members</Link>
        </div>
        <div className="memberGrid">
          {members.data?.map((result, index) =>
            result.status === "success" ? (
              <article key={result.result}>
                <b>{result.result.slice(2, 4).toUpperCase()}</b>
                <span>{shortAddress(result.result)}</span>
                <small>{index === 0 ? "Owner" : "Member"}</small>
              </article>
            ) : null,
          )}
        </div>
      </section>

      <nav className="subnavCards">
        <Link href={`/circles/${circleId}/tasks/create`}>Create task</Link>
        <Link href={`/circles/${circleId}/treasury`}>Treasury</Link>
        <Link href={`/circles/${circleId}/leaderboard`}>Leaderboard</Link>
        <Link href={`/circles/${circleId}/graph`}>Collaboration graph</Link>
      </nav>
    </>
  );
}
