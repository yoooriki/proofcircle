# Hackathon submission copy

## Name

ProofCircle

## Tagline

Turn verified collaboration into portable onchain reputation.

## Short description

ProofCircle is a social coordination protocol for Web3 communities. Communities
create Circles, publish rewarded tasks, verify completed work through peers, and
issue non-transferable contribution attestations. Rewards are escrowed and
settled on Arbitrum.

## Problem

Community work is fragmented across chats, spreadsheets, bounty platforms, and
multisigs. Contributors cannot carry credible proof of what they shipped, while
operators lack a reliable way to discover trustworthy collaborators.

## Solution

ProofCircle replaces follower-count reputation with evidence:

1. a trusted Circle defines membership and a verification threshold;
2. a member publishes and funds a task;
3. another member claims it and submits proof;
4. peers verify the contribution;
5. the protocol releases the reward and records portable reputation.

## Why Arbitrum

Social coordination creates frequent, low-value transactions: claims,
submissions, verifications, attestations, and small payouts. Arbitrum provides
the low fees and Ethereum security needed for those actions to become part of
normal community behavior rather than an occasional settlement step.

## What is technically notable

- exact-value ERC-20 escrow with fee-on-transfer rejection;
- community treasuries with automatic verified-work settlement;
- threshold peer verification with duplicate and self-verification protection;
- non-transferable contribution attestations;
- live task and Circle reads from Arbitrum;
- two-step token approval UX;
- no mandatory storage provider for the basic demo;
- safe handling of external proof URLs.

## Current status

- Core Solidity protocol implemented
- Responsive Next.js product implemented
- Wallet and Arbitrum Sepolia integration implemented
- Full contribution and reward lifecycle tested
- Contributor leaderboard and Circle relationship graph implemented
- Local deployment verified

## Roadmap

1. Event indexer and contributor graph
2. EAS-compatible attestations
3. Farcaster distribution and identity
4. Dispute modules selected per Circle
5. Stylus reputation aggregation for larger cross-community graphs
