"use client";

import { Coins, LockKeyhole, WalletCards } from "lucide-react";
import { formatUnits, zeroAddress } from "viem";
import { useReadContract } from "wagmi";
import { ActionLauncher } from "@/components/ActionLauncher";
import {
  erc20Abi,
  proofCircleAbi,
  proofCircleAddress,
} from "@/lib/proofCircle";

export function TreasuryView({ circleId }: { circleId: bigint }) {
  const circle = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "circles",
    args: [circleId],
  });
  const token = circle.data?.[1] ?? zeroAddress;
  const treasury = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "treasuryBalance",
    args: [circleId],
  });
  const decimals = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "decimals",
    query: { enabled: token !== zeroAddress },
  });
  const symbol = useReadContract({
    address: token,
    abi: erc20Abi,
    functionName: "symbol",
    query: { enabled: token !== zeroAddress },
  });

  return (
    <>
      <section className="treasuryHero">
        <Coins size={30} />
        <div>
          <span className="sectionLabel">AVAILABLE TREASURY</span>
          <strong>
            {formatUnits(treasury.data ?? 0n, Number(decimals.data ?? 18))}{" "}
            {symbol.data ?? ""}
          </strong>
          <small>{token === zeroAddress ? "No reward token configured" : token}</small>
        </div>
      </section>
      <section className="routeActions treasuryActions">
        <ActionLauncher action="fund" circleId={circleId.toString()}><WalletCards size={15} /> Fund treasury</ActionLauncher>
        <ActionLauncher action="withdraw" circleId={circleId.toString()}><LockKeyhole size={15} /> Withdraw unlocked funds</ActionLauncher>
        <ActionLauncher action="task" circleId={circleId.toString()}><Coins size={15} /> Create treasury task</ActionLauncher>
      </section>
      <div className="securityNote">
        Rewards assigned to treasury-backed tasks are removed from the available
        balance. They cannot be withdrawn while locked and return to the treasury
        if an open task is cancelled.
      </div>
    </>
  );
}
