"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Check,
  ExternalLink,
  LoaderCircle,
  Plus,
  UserPlus,
  X,
} from "lucide-react";
import { formatUnits, isAddress, parseUnits, zeroAddress } from "viem";
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";
import {
  erc20Abi,
  isContractConfigured,
  proofCircleAbi,
  proofCircleAddress,
} from "@/lib/proofCircle";
import { encodeMetadata } from "@/lib/metadata";

type Action =
  | "circle"
  | "member"
  | "fund"
  | "withdraw"
  | "task"
  | "claim"
  | "submit"
  | "verify"
  | "cancel";

type TransactionIntent = "approve" | "protocol" | null;

const actionLabels: Record<Action, string> = {
  circle: "Create Circle",
  member: "Invite member",
  fund: "Fund treasury",
  withdraw: "Withdraw treasury",
  task: "Create task",
  claim: "Claim task",
  submit: "Submit work",
  verify: "Verify contribution",
  cancel: "Cancel task",
};

export function OnchainPanel() {
  const { address, isConnected } = useAccount();
  const [action, setAction] = useState<Action | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Community");
  const [skills, setSkills] = useState("");
  const [deadline, setDeadline] = useState("");
  const [proofType, setProofType] = useState("github");
  const [rewardToken, setRewardToken] = useState<string>(zeroAddress);
  const [threshold, setThreshold] = useState("2");
  const [circleId, setCircleId] = useState("1");
  const [taskId, setTaskId] = useState("1");
  const [memberAddress, setMemberAddress] = useState("");
  const [proofURI, setProofURI] = useState("ipfs://");
  const [rewardAmount, setRewardAmount] = useState("0");
  const [fundingSource, setFundingSource] = useState<"wallet" | "treasury">(
    "wallet",
  );
  const [intent, setIntent] = useState<TransactionIntent>(null);
  const [notice, setNotice] = useState("");

  const selectedCircleId = /^\d+$/.test(circleId) ? BigInt(circleId) : 0n;
  const circle = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "circles",
    args: [selectedCircleId],
    query: {
      enabled:
        isContractConfigured &&
        (action === "task" || action === "fund" || action === "withdraw") &&
        selectedCircleId > 0n,
    },
  });
  const circleRewardToken = circle.data?.[1] ?? zeroAddress;

  const tokenDecimals = useReadContract({
    address: circleRewardToken,
    abi: erc20Abi,
    functionName: "decimals",
    query: {
      enabled:
        (action === "task" || action === "fund" || action === "withdraw") &&
        circleRewardToken !== zeroAddress,
    },
  });
  const tokenSymbol = useReadContract({
    address: circleRewardToken,
    abi: erc20Abi,
    functionName: "symbol",
    query: {
      enabled:
        (action === "task" || action === "fund" || action === "withdraw") &&
        circleRewardToken !== zeroAddress,
    },
  });

  const rewardUnits = useMemo(() => {
    try {
      return parseUnits(rewardAmount || "0", Number(tokenDecimals.data ?? 18));
    } catch {
      return 0n;
    }
  }, [rewardAmount, tokenDecimals.data]);

  const allowance = useReadContract({
    address: circleRewardToken,
    abi: erc20Abi,
    functionName: "allowance",
    args: address ? [address, proofCircleAddress] : undefined,
    query: {
      enabled:
        (action === "fund" ||
          (action === "task" && fundingSource === "wallet")) &&
        circleRewardToken !== zeroAddress &&
        Boolean(address),
    },
  });
  const usesWalletToken =
    action === "fund" ||
    (action === "task" && fundingSource === "wallet");
  const needsApproval =
    usesWalletToken &&
    rewardUnits > 0n &&
    (allowance.data ?? 0n) < rewardUnits;
  const treasury = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "treasuryBalance",
    args: [selectedCircleId],
    query: {
      enabled:
        isContractConfigured &&
        (action === "task" || action === "withdraw") &&
        selectedCircleId > 0n,
    },
  });

  const circleCount = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "circleCount",
    query: { enabled: isContractConfigured },
  });
  const taskCount = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "taskCount",
    query: { enabled: isContractConfigured },
  });
  const attestationCount = useReadContract({
    address: proofCircleAddress,
    abi: proofCircleAbi,
    functionName: "attestationCount",
    args: address ? [address] : undefined,
    query: { enabled: isContractConfigured && Boolean(address) },
  });

  const {
    data: hash,
    error,
    isPending,
    writeContract,
    reset,
  } = useWriteContract();
  const receipt = useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (!receipt.isSuccess) return;

    if (intent === "approve") {
      setNotice("Token approved. You can now create the rewarded task.");
      void allowance.refetch();
    } else {
      setAction(null);
      setNotice("Transaction confirmed on Arbitrum Sepolia.");
      void circleCount.refetch();
      void taskCount.refetch();
      void attestationCount.refetch();
      window.dispatchEvent(new Event("proofcircle:confirmed"));
    }
    setIntent(null);
    reset();
    // Refetch helpers are stable Wagmi query methods; rerun only after receipt state changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [receipt.isSuccess]);

  useEffect(() => {
    function openFromTask(
      event: Event,
    ) {
      const detail = (
        event as CustomEvent<{
          action: Action;
          circleId?: string;
          taskId?: string;
        }>
      ).detail;
      if (!detail || !(detail.action in actionLabels)) {
        return;
      }
      reset();
      setNotice("");
      if (detail.circleId) setCircleId(detail.circleId);
      if (detail.taskId) setTaskId(detail.taskId);
      setAction(detail.action);
    }

    window.addEventListener("proofcircle:action", openFromTask);
    return () => window.removeEventListener("proofcircle:action", openFromTask);
  }, [reset]);

  function writeProtocol(actionName: Action) {
    const shared = { address: proofCircleAddress, abi: proofCircleAbi } as const;
    setIntent("protocol");
    const metadataURI = encodeMetadata({
      name: name.trim(),
      description: description.trim() || undefined,
      category: actionName === "task" ? category : undefined,
      skills:
        actionName === "task"
          ? skills
              .split(",")
              .map((skill) => skill.trim().toLowerCase())
              .filter(Boolean)
          : undefined,
      deadline: actionName === "task" && deadline ? deadline : undefined,
      proofType: actionName === "task" ? proofType : undefined,
    });

    if (actionName === "circle") {
      writeContract({
        ...shared,
        functionName: "createCircle",
        args: [
          metadataURI,
          rewardToken as `0x${string}`,
          Number(threshold),
        ],
      });
    } else if (actionName === "member") {
      writeContract({
        ...shared,
        functionName: "addMember",
        args: [BigInt(circleId), memberAddress as `0x${string}`],
      });
    } else if (actionName === "fund") {
      writeContract({
        ...shared,
        functionName: "fundCircle",
        args: [BigInt(circleId), rewardUnits],
      });
    } else if (actionName === "withdraw") {
      writeContract({
        ...shared,
        functionName: "withdrawCircleFunds",
        args: [
          BigInt(circleId),
          memberAddress as `0x${string}`,
          rewardUnits,
        ],
      });
    } else if (actionName === "task" && fundingSource === "treasury") {
      writeContract({
        ...shared,
        functionName: "createTreasuryTask",
        args: [BigInt(circleId), metadataURI, rewardUnits],
      });
    } else if (actionName === "task") {
      writeContract({
        ...shared,
        functionName: "createTask",
        args: [BigInt(circleId), metadataURI, rewardUnits],
      });
    } else if (actionName === "claim") {
      writeContract({
        ...shared,
        functionName: "claimTask",
        args: [BigInt(taskId)],
      });
    } else if (actionName === "submit") {
      writeContract({
        ...shared,
        functionName: "submitWork",
        args: [BigInt(taskId), proofURI],
      });
    } else if (actionName === "verify") {
      writeContract({
        ...shared,
        functionName: "verifyContribution",
        args: [BigInt(taskId)],
      });
    } else {
      writeContract({
        ...shared,
        functionName: "cancelTask",
        args: [BigInt(taskId)],
      });
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!action || !isContractConfigured) return;

    if (
      (action === "fund" ||
        (action === "task" && fundingSource === "wallet")) &&
      needsApproval
    ) {
      setIntent("approve");
      writeContract({
        address: circleRewardToken,
        abi: erc20Abi,
        functionName: "approve",
        args: [proofCircleAddress, rewardUnits],
      });
      return;
    }

    writeProtocol(action);
  }

  const busy = isPending || receipt.isLoading;
  const actionIcon = (item: Action) => {
    if (item === "circle" || item === "task") return <Plus size={15} />;
    if (item === "member") return <UserPlus size={15} />;
    return <Check size={15} />;
  };

  return (
    <section className="chainPanel" id="onchain-actions">
      <div className="chainIntro">
        <span className="sectionLabel">LIVE PROTOCOL</span>
        <h2>Turn collaboration into proof.</h2>
        <p>
          Create a Circle, invite peers, escrow an ERC-20 reward, and release it
          after threshold verification on Arbitrum Sepolia.
        </p>
        {!isContractConfigured && (
          <div className="configNotice">
            Demo mode — set <code>NEXT_PUBLIC_PROOF_CIRCLE_ADDRESS</code> after
            deployment to enable transactions.
          </div>
        )}
        {notice && <div className="successNotice">{notice}</div>}
      </div>

      <div className="chainData">
        <div><span>Circles</span><strong>{String(circleCount.data ?? "—")}</strong></div>
        <div><span>Tasks</span><strong>{String(taskCount.data ?? "—")}</strong></div>
        <div><span>Your proofs</span><strong>{String(attestationCount.data ?? "—")}</strong></div>
      </div>

      <div className="chainActions">
        {(Object.keys(actionLabels) as Action[]).map((item) => (
          <button
            key={item}
            disabled={!isConnected || !isContractConfigured}
            onClick={() => {
              reset();
              setNotice("");
              setAction(item);
            }}
          >
            {actionIcon(item)}
            {actionLabels[item]}
          </button>
        ))}
      </div>

      {action && (
        <div className="modalBackdrop" role="presentation">
          <form className="actionModal" onSubmit={submit}>
            <button className="modalClose" type="button" onClick={() => setAction(null)}>
              <X size={18} />
            </button>
            <span className="sectionLabel">ARBITRUM SEPOLIA</span>
            <h2>{actionLabels[action]}</h2>

            {(action === "circle" || action === "task") && (
              <>
                <label>
                  {action === "circle" ? "Circle name" : "Task title"}
                  <input
                    required
                    maxLength={80}
                    placeholder={action === "circle" ? "Arbitrum Builders" : "Ship the onboarding kit"}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </label>
                <label>
                  Description
                  <textarea
                    maxLength={280}
                    placeholder="What is this community or contribution about?"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                  />
                </label>
              </>
            )}
            {action === "circle" && (
              <>
                <label>
                  Reward token
                  <input required pattern="0x[a-fA-F0-9]{40}" value={rewardToken} onChange={(event) => setRewardToken(event.target.value)} />
                  <small>Use the zero address for a Circle without rewards.</small>
                </label>
                <label>
                  Verification threshold
                  <input required min="1" type="number" value={threshold} onChange={(event) => setThreshold(event.target.value)} />
                </label>
              </>
            )}
            {(action === "member" ||
              action === "task" ||
              action === "fund" ||
              action === "withdraw") && (
              <label>
                Circle ID
                <input required min="1" type="number" value={circleId} onChange={(event) => setCircleId(event.target.value)} />
              </label>
            )}
            {(action === "member" || action === "withdraw") && (
              <label>
                {action === "member" ? "Member wallet" : "Recipient wallet"}
                <input
                  required
                  pattern="0x[a-fA-F0-9]{40}"
                  placeholder="0x…"
                  value={memberAddress}
                  onChange={(event) => setMemberAddress(event.target.value)}
                />
              </label>
            )}
            {(action === "task" ||
              action === "fund" ||
              action === "withdraw") && (
              <>
                {action === "task" && (
                  <>
                    <label>
                      Category
                      <select value={category} onChange={(event) => setCategory(event.target.value)}>
                        <option>Community</option>
                        <option>Engineering</option>
                        <option>Design</option>
                        <option>Content</option>
                        <option>Research</option>
                      </select>
                    </label>
                    <label>
                      Required skills
                      <input
                        placeholder="nextjs, wagmi, design"
                        value={skills}
                        onChange={(event) => setSkills(event.target.value)}
                      />
                      <small>Comma-separated skills power collaborator matching.</small>
                    </label>
                    <label>
                      Deadline
                      <input
                        type="date"
                        value={deadline}
                        onChange={(event) => setDeadline(event.target.value)}
                      />
                    </label>
                    <label>
                      Expected proof
                      <select value={proofType} onChange={(event) => setProofType(event.target.value)}>
                        <option value="github">GitHub</option>
                        <option value="demo">Live demo</option>
                        <option value="document">Document</option>
                        <option value="ipfs">IPFS artifact</option>
                      </select>
                    </label>
                    <label>
                      Funding source
                      <select
                        value={fundingSource}
                        onChange={(event) =>
                          setFundingSource(event.target.value as "wallet" | "treasury")
                        }
                      >
                        <option value="wallet">My wallet</option>
                        <option value="treasury">Circle treasury</option>
                      </select>
                    </label>
                  </>
                )}
                <div className="tokenContext">
                  <span>Circle token</span>
                  <strong>
                    {circle.isLoading
                      ? "Loading…"
                      : circleRewardToken === zeroAddress
                        ? "No reward token"
                        : `${tokenSymbol.data ?? "ERC-20"} · ${circleRewardToken.slice(0, 8)}…`}
                  </strong>
                </div>
                {(action === "task" || action === "withdraw") && (
                  <div className="tokenContext">
                    <span>Treasury balance</span>
                    <strong>
                      {formatUnits(
                        treasury.data ?? 0n,
                        Number(tokenDecimals.data ?? 18),
                      )}{" "}
                      {tokenSymbol.data ?? ""}
                    </strong>
                  </div>
                )}
                <label>
                  {action === "fund"
                    ? "Deposit amount"
                    : action === "withdraw"
                      ? "Withdrawal amount"
                      : "Reward amount"}
                  <input
                    required
                    min="0"
                    step="any"
                    type="number"
                    value={rewardAmount}
                    onChange={(event) => setRewardAmount(event.target.value)}
                  />
                  {needsApproval && <small>First transaction: approve {rewardAmount} {tokenSymbol.data ?? "tokens"}.</small>}
                </label>
              </>
            )}
            {["claim", "submit", "verify", "cancel"].includes(action) && (
              <label>
                Task ID
                <input required min="1" type="number" value={taskId} onChange={(event) => setTaskId(event.target.value)} />
              </label>
            )}
            {action === "submit" && (
              <label>
                Proof URI
                <input
                  required
                  pattern="(ipfs://.*|https?://.*)"
                  title="Use an IPFS, HTTP, or HTTPS URL."
                  value={proofURI}
                  onChange={(event) => setProofURI(event.target.value)}
                />
              </label>
            )}

            {(action === "member" || action === "withdraw") &&
              memberAddress &&
              !isAddress(memberAddress) && (
              <p className="formError">Enter a valid EVM wallet address.</p>
            )}
            {error && <p className="formError">{error.message}</p>}
            {hash && (
              <a
                className="txLink"
                href={`https://sepolia.arbiscan.io/tx/${hash}`}
                target="_blank"
                rel="noreferrer"
              >
                View pending transaction <ExternalLink size={13} />
              </a>
            )}
            <button
              className="primary modalSubmit"
              disabled={
                busy ||
                ((action === "member" || action === "withdraw") &&
                  !isAddress(memberAddress)) ||
                ((action === "task" ||
                  action === "fund" ||
                  action === "withdraw") &&
                  circle.isLoading) ||
                (action === "fund" &&
                  (circleRewardToken === zeroAddress || rewardUnits === 0n)) ||
                (action === "task" &&
                  fundingSource === "wallet" &&
                  rewardUnits > 0n &&
                  circleRewardToken === zeroAddress) ||
                (action === "task" &&
                  fundingSource === "treasury" &&
                  rewardUnits > (treasury.data ?? 0n)) ||
                (action === "withdraw" &&
                  (rewardUnits === 0n ||
                    rewardUnits > (treasury.data ?? 0n)))
              }
            >
              {busy && <LoaderCircle className="spinner" size={17} />}
              {receipt.isLoading
                ? "Confirming…"
                : isPending
                  ? "Check wallet…"
                  : (action === "task" || action === "fund") && needsApproval
                    ? `Approve ${tokenSymbol.data ?? "token"}`
                    : actionLabels[action]}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
