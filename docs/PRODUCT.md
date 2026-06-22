# ProofCircle — Product Brief

## One-line pitch

ProofCircle turns verified collaboration into portable onchain reputation.

## Problem

Web3 communities coordinate work across chats, spreadsheets, bounty tools, and
multisigs. The result is fragmented:

- contributors struggle to prove what they have shipped;
- community operators struggle to find trustworthy collaborators;
- reward decisions are opaque and disconnected from contribution history;
- follower counts and token balances are poor proxies for reputation.

## Product

A Circle is a community with members, tasks, a verification policy, and a
treasury. Members claim tasks and submit proof. Peers verify the work. Once a
threshold is reached, ProofCircle records a non-transferable contribution
attestation and releases the reward.

## Hackathon MVP

- Wallet-based identity
- Circle creation and membership
- Task publishing and claiming
- Proof submission
- Threshold peer verification
- Portable contribution attestations
- Onchain contributor leaderboard and Circle relationship graph
- ERC-20 reward escrow and payout
- Circle activity and contributor reputation views

## Demo story

1. A community lead creates the Arbitrum Builders Circle.
2. They fund a 250 USDC task to produce an onboarding kit.
3. A contributor claims it and submits an IPFS proof.
4. Two Circle members verify the work.
5. The contributor receives the reward and a permanent contribution record.
6. Another Circle can inspect that record before inviting them to a new task.

The dashboard reads the newest tasks and wallet attestation count directly from
Arbitrum. Example contributor profiles and the activity sentence are visibly
labelled as demo content until an event indexer is added.

## What is deliberately out of scope for v1

- Tradable reputation tokens
- Fully decentralized membership disputes
- General-purpose social feed
- Complex privacy claims
- Cross-chain reputation aggregation

## Success metrics

- Task completion rate
- Median time from submission to verification
- Percentage of contributors completing a second task
- Number of attestations reused across more than one Circle
