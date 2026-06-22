# Architecture

```mermaid
flowchart LR
  W[Wallet] --> UI[Next.js + Wagmi]
  UI --> RPC[Arbitrum Sepolia RPC]
  RPC --> PC[ProofCircle contract]
  PC --> ERC[Circle ERC-20]
  PC --> ATT[Non-transferable attestations]
  META[Inline JSON or IPFS metadata] --> UI
  PC --> META
```

## Contract responsibilities

`ProofCircle.sol` is the source of truth for:

- Circle ownership, membership, reward token, and verification threshold
- task state transitions
- exact ERC-20 reward escrow and refunds
- Circle treasury deposits, owner-controlled spending, and withdrawals
- peer verification uniqueness
- completion attestations
- enumerable Circle members and contributors for the MVP trust graph
- explicit reputation scores (100 points per completed contribution)

The contract rejects fee-on-transfer tokens because they can underfund the
advertised reward.

## Client responsibilities

The Next.js client:

- connects an injected wallet;
- enforces Arbitrum Sepolia;
- reads recent Circles, tasks, and wallet attestation count;
- encodes simple metadata as a JSON data URI, so IPFS is optional;
- guides rewarded tasks through ERC-20 approval and creation;
- supports either creator-funded or Circle-treasury-funded tasks;
- converts IPFS proof links to an HTTPS gateway.

## Trust model

- Circle owners control membership.
- A contributor cannot verify their own submission.
- Each member can verify a task only once.
- Completion requires the Circle’s configured threshold.
- Reputation is not tradable; it is derived from completed contribution
  attestations.

## Deliberate MVP boundaries

- No dispute or arbitration layer
- No private contribution proofs
- No event indexer or cross-chain aggregation
- No upgradeable proxy
- No production audit
