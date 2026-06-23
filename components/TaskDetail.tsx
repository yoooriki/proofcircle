"use client";

import { ExternalLink, ShieldCheck, UserRound } from "lucide-react";
import { useEffect } from "react";
import { zeroAddress } from "viem";
import { useAccount, useReadContract } from "wagmi";
import { ActionLauncher } from "@/components/ActionLauncher";
import { decodeMetadata } from "@/lib/metadata";
import { proofHref, shortAddress } from "@/lib/format";
import { proofCircleAbi, proofCircleAddress } from "@/lib/proofCircle";
import { AIRecommendationPanel } from "@/components/ai/AIRecommendationPanel";

const stateLabels = ["Open", "Claimed", "Submitted", "Completed", "Cancelled"];

export function TaskDetail({ taskId }: { taskId: bigint }) {
  const { address, isConnected } = useAccount();
  const task = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "tasks",
    args: [taskId],
  });
  const data = task.data;
  const circleId = data?.[0] ?? 0n;
  const circle = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "circles",
    args: [circleId],
    query: { enabled: circleId > 0n },
  });
  const membership = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "isMember",
    args: address && circleId > 0n ? [circleId, address] : undefined,
    query: { enabled: Boolean(address) && circleId > 0n },
  });
  const verified = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "hasVerified",
    args: address ? [taskId, address] : undefined,
    query: { enabled: Boolean(address) },
  });

  useEffect(() => {
    const refresh = () => {
      void task.refetch();
      void circle.refetch();
      void membership.refetch();
      void verified.refetch();
    };
    window.addEventListener("proofcircle:confirmed", refresh);
    return () => window.removeEventListener("proofcircle:confirmed", refresh);
  }, [circle, membership, task, verified]);

  if (task.isLoading || !data) return <div className="routeEmpty">Loading task…</div>;

  const [
    ,
    creator,
    contributor,
    reward,
    state,
    metadataURI,
    proofURI,
    verificationCount,
  ] = data;
  const metadata = decodeMetadata(metadataURI);
  const proof = proofHref(proofURI);
  const threshold = circle.data?.[3] ?? 0;
  const isCreator = address?.toLowerCase() === creator.toLowerCase();
  const isContributor =
    contributor !== zeroAddress &&
    address?.toLowerCase() === contributor.toLowerCase();
  const canVerify =
    Number(state) === 2 &&
    Boolean(membership.data) &&
    !isContributor &&
    !verified.data;

  return (
    <>
      <section className="detailHero taskDetailHero">
        <div className="detailAvatar taskDetailIcon">
          {metadata?.category?.slice(0, 2).toUpperCase() ?? "TK"}
        </div>
        <div>
          <span className="sectionLabel">TASK #{taskId.toString()}</span>
          <h2>{metadata?.name ?? `Task #${taskId}`}</h2>
          <p>{metadata?.description ?? "No description provided."}</p>
          <small>
            Circle #{circleId.toString()} · created by {shortAddress(creator)}
            {metadata?.deadline ? ` · due ${metadata.deadline}` : ""}
            {metadata?.proofType ? ` · ${metadata.proofType} proof` : ""}
          </small>
        </div>
        <span className={`largeStatus state-${Number(state)}`}>
          {stateLabels[Number(state)]}
        </span>
      </section>

      <section className="statsGrid">
        <article><UserRound /><span>Contributor</span><strong>{contributor === zeroAddress ? "Unassigned" : shortAddress(contributor)}</strong></article>
        <article><ShieldCheck /><span>Verification</span><strong>{verificationCount.toString()} / {threshold.toString()}</strong></article>
        <article><span>Reward units</span><strong>{reward.toString()}</strong></article>
      </section>

      <section className="routePanel taskLifecycle">
        <div className="routePanelHeader">
          <div><span className="sectionLabel">LIFECYCLE</span><h2>Available action</h2></div>
          {proof && (
            <a href={proof} rel="noreferrer" target="_blank">
              Open proof <ExternalLink size={13} />
            </a>
          )}
        </div>
        <div className="lifecycleSteps">
          {stateLabels.map((label, index) => (
            <div className={index <= Number(state) && Number(state) !== 4 ? "done" : ""} key={label}>
              <b>{index + 1}</b><span>{label}</span>
            </div>
          ))}
        </div>
        <div className="routeActions">
          {Number(state) === 0 && membership.data && (
            <ActionLauncher action="claim" taskId={taskId.toString()}>Claim task</ActionLauncher>
          )}
          {Number(state) === 0 && isCreator && (
            <ActionLauncher action="cancel" taskId={taskId.toString()}>Cancel task</ActionLauncher>
          )}
          {Number(state) === 1 && isContributor && (
            <ActionLauncher action="submit" taskId={taskId.toString()}>Submit proof</ActionLauncher>
          )}
          {canVerify && (
            <ActionLauncher action="verify" taskId={taskId.toString()}>Verify contribution</ActionLauncher>
          )}
          {!isConnected && <span>Connect a wallet to see eligible actions.</span>}
        </div>
      </section>

      <AIRecommendationPanel
        requiredSkills={
          metadata?.skills?.length
            ? metadata.skills
            : metadata?.category
            ? [metadata.category.toLowerCase()]
            : ["frontend", "solidity"]
        }
      />
    </>
  );
}
