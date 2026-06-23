# ProofCircle

ProofCircle is an onchain collaboration network where communities turn completed
work into portable reputation.

The MVP demonstrates one complete loop:

1. Create a Circle.
2. Publish and claim a task.
3. Have Circle members verify the contribution.
4. Record a non-transferable contribution attestation.
5. Release the task reward from the Circle treasury.

For rewarded tasks, the UI guides the creator through ERC-20 approval before
task creation. The contract enforces exact-value escrow and rejects
fee-on-transfer tokens so contributors cannot receive less than advertised.
Circles can also hold an ERC-20 treasury: anyone may fund it, while only the
Circle owner can create treasury-backed tasks or withdraw unlocked funds.
The dashboard reads the latest five tasks and the connected wallet's
attestation count directly from the deployed contract.
Circle and task metadata can be entered directly in the UI and stored as inline
JSON, so IPFS is optional for the core demo. Submitted work proofs accept IPFS
or HTTP(S) links.

## Why Arbitrum

ProofCircle needs inexpensive, frequent transactions for claims, peer
verification, attestations, and small rewards. The MVP targets Arbitrum Sepolia
and is designed to graduate to Arbitrum One.

## Structure

- `app/` — multi-page Next.js product
- `components/` — reusable product, wallet, task, Circle, graph, and profile UI
- `contracts/ProofCircle.sol` — core protocol contract
- `test/ProofCircle.test.js` — contract behavior tests
- `lib/generated/proofCircleAbi.ts` — ABI generated from the Hardhat artifact
- `docs/PRODUCT.md` — product and hackathon scope
- `docs/DEMO.md` — three-minute judging walkthrough
- `docs/ARCHITECTURE.md` — system and trust model
- `docs/SUBMISSION.md` — ready-to-use HackQuest submission copy
- `docs/COMPLETION.md` — requirement-by-requirement MVP audit
- `ProofCircle_Optimized_README.md` — complete product specification

## Product routes

| Route | Purpose |
| --- | --- |
| `/` | Product landing page |
| `/dashboard` | Live protocol metrics, tasks, reputation, and quick actions |
| `/circles` | Circle directory |
| `/circles/create` | Circle creation flow |
| `/circles/[circleId]` | Circle detail, members, treasury, and tasks |
| `/circles/[circleId]/members` | Member management |
| `/circles/[circleId]/tasks/create` | Wallet- or treasury-funded task creation |
| `/circles/[circleId]/tasks/[taskId]` | Task lifecycle, proof, verification, and AI matching |
| `/circles/[circleId]/treasury` | Funding and unlocked-fund withdrawal |
| `/leaderboard` | Global verified-contributor ranking |
| `/profile/[address]` | REP and contribution attestations |
| `/graph` | Circle collaboration graph |
| `/demo` | Judge-ready walkthrough and setup guidance |

## Backend architecture

ProofCircle currently has no traditional REST or database backend. Its backend
is the `ProofCircle.sol` smart contract deployed on Arbitrum. The Next.js client
uses Wagmi and an RPC endpoint to read and write contract state directly.

```mermaid
flowchart LR
  Wallet[User wallet] --> UI[Next.js + Wagmi]
  UI --> RPC[Arbitrum Sepolia RPC]
  RPC --> Contract[ProofCircle contract]
  Contract --> Token[Circle ERC-20]
  Contract --> Treasury[Community treasury]
  Contract --> Reputation[Reputation and attestations]
```

Primary backend files:

- `contracts/ProofCircle.sol` — protocol state, permissions, funds, and workflow
- `lib/proofCircle.ts` — frontend contract ABI
- `components/OnchainPanel.tsx` — transaction orchestration and forms

## Core data models

### Circle

```solidity
struct Circle {
    address owner;
    address rewardToken;
    string metadataURI;
    uint32 verificationThreshold;
    uint64 memberCount;
}
```

### Task

```solidity
struct Task {
    uint256 circleId;
    address creator;
    address contributor;
    uint96 reward;
    TaskState state;
    string metadataURI;
    string proofURI;
    uint32 verificationCount;
}
```

### Attestation

```solidity
struct Attestation {
    uint256 circleId;
    uint256 taskId;
    uint64 issuedAt;
    string metadataURI;
}
```

Task states:

| Value | State | Meaning |
| --- | --- | --- |
| `0` | `Open` | Available to Circle members |
| `1` | `Claimed` | Assigned to a contributor |
| `2` | `Submitted` | Proof submitted and awaiting verification |
| `3` | `Completed` | Threshold reached, reward and REP issued |
| `4` | `Cancelled` | Cancelled before being claimed |

## Contract write interfaces

| Function | Permission | Behavior |
| --- | --- | --- |
| `createCircle(metadataURI, rewardToken, verificationThreshold)` | Any wallet | Creates a Circle; caller becomes owner and first member |
| `addMember(circleId, member)` | Circle owner | Adds a wallet to the Circle |
| `fundCircle(circleId, amount)` | Any wallet | Deposits the Circle ERC-20 into its treasury |
| `withdrawCircleFunds(circleId, recipient, amount)` | Circle owner | Withdraws unlocked treasury funds |
| `createTask(circleId, metadataURI, reward)` | Circle member | Creates a task funded by the caller |
| `createTreasuryTask(circleId, metadataURI, reward)` | Circle owner | Creates a task funded by the Circle treasury |
| `claimTask(taskId)` | Circle member | Claims an open task |
| `submitWork(taskId, proofURI)` | Assigned contributor | Submits an IPFS or HTTP(S) proof |
| `verifyContribution(taskId)` | Another Circle member | Records one peer verification |
| `cancelTask(taskId)` | Task creator | Cancels an unclaimed task and returns its reward |

The UI also uses these ERC-20 methods:

| Function | Purpose |
| --- | --- |
| `approve(spender, amount)` | Authorizes task escrow or treasury funding |
| `allowance(owner, spender)` | Determines whether approval is required |
| `decimals()` | Converts human-readable token amounts |
| `symbol()` | Displays the reward token |

## Contract read interfaces

| Function | Result |
| --- | --- |
| `circleCount()` | Total Circles |
| `taskCount()` | Total tasks |
| `circles(circleId)` | Circle configuration |
| `tasks(taskId)` | Task data and current state |
| `isMember(circleId, wallet)` | Circle membership |
| `memberAt(circleId, index)` | Enumerable Circle member |
| `treasuryBalance(circleId)` | Available treasury balance |
| `treasuryFundedTask(taskId)` | Whether a task uses treasury funds |
| `hasVerified(taskId, wallet)` | Whether a member already verified |
| `attestationCount(wallet)` | Number of contribution attestations |
| `attestationAt(wallet, index)` | One contribution attestation |
| `reputation(wallet)` | Contributor REP score |
| `contributorCount()` | Number of indexed contributors |
| `contributorAt(index)` | Enumerable contributor wallet |

## Main business flow

```mermaid
stateDiagram-v2
  [*] --> Open: Create task and escrow reward
  Open --> Claimed: Circle member claims
  Open --> Cancelled: Creator cancels
  Claimed --> Submitted: Contributor submits proof
  Submitted --> Submitted: Verification below threshold
  Submitted --> Completed: Verification threshold reached
  Completed --> [*]: Reward + REP + attestation
  Cancelled --> [*]: Refund wallet or Circle treasury
```

End-to-end lifecycle:

1. A wallet creates a Circle and selects its ERC-20 reward token and
   verification threshold.
2. The owner invites contributors and peer verifiers.
3. Any wallet may fund the Circle treasury.
4. A member creates a wallet-funded task, or the owner creates a
   treasury-funded task.
5. The reward is escrowed immediately.
6. A Circle member claims the task.
7. The contributor submits an IPFS or HTTP(S) proof.
8. Other Circle members verify the contribution.
9. When the threshold is reached:
   - the task becomes `Completed`;
   - the contributor receives the exact escrowed reward;
   - an address-bound, non-transferable attestation is created;
   - the contributor receives `100 REP`;
   - a first-time contributor is added to the enumerable contributor index.
10. If an open task is cancelled, a wallet-funded reward returns to its creator,
    while a treasury-funded reward returns to the Circle treasury.

## Contract events

These events can support a future indexer or API:

- `CircleCreated`
- `MemberAdded`
- `TreasuryFunded`
- `TreasuryWithdrawn`
- `TaskCreated`
- `TaskClaimed`
- `WorkSubmitted`
- `TaskCancelled`
- `ContributionVerified`
- `ContributionAttested`

## Current permission model

- Circle owners control membership and treasury spending.
- Any Circle member may create a personally funded task.
- Only the Circle owner may create a treasury-funded task.
- Only Circle members may claim or verify tasks.
- Contributors cannot verify their own work.
- Each member may verify a task only once.
- Only an open, unclaimed task can be cancelled.
- Fee-on-transfer tokens are rejected to prevent underfunded rewards.

## Recommended backend improvements

1. Add task deadlines, claim abandonment, and reassignment.
2. Add submission rejection, proof revision, and dispute arbitration.
3. Prevent verification thresholds from exceeding the available verifier count.
4. Add member removal, ownership transfer, and Circle configuration updates.
5. Replace fixed `100 REP` rewards with task weight, verifier count, and Circle
   trust inputs.
6. Add an event indexer and query API instead of relying on repeated RPC reads.
7. Add EIP-2612 Permit support to reduce ERC-20 approval transactions.
8. Add pause controls, more granular roles, and a production security audit.
9. Generate the frontend ABI from Hardhat artifacts instead of maintaining it
   manually.
10. Add the existing treasury-withdrawal contract function to the frontend UI.

## Local development

```bash
pnpm install
pnpm dev
```

Quality gates:

```bash
pnpm lint
pnpm test
pnpm build
```

`pnpm test` runs ESLint, TypeScript checking, and the Hardhat contract suite.

Regenerate the frontend ABI after changing the contract:

```bash
pnpm compile
```

Copy `.env.example` to `.env.local` before connecting the UI to a deployed
contract.

## Deploy to Arbitrum Sepolia

Set `DEPLOYER_PRIVATE_KEY` and `ARBITRUM_SEPOLIA_RPC_URL`, then run:

```bash
pnpm deploy:sepolia
```

Copy the printed contract address into
`NEXT_PUBLIC_PROOF_CIRCLE_ADDRESS` in `.env.local` and restart the app. The
onchain action panel will then enable Circle creation, task operations, proof
submission, peer verification, and cancellation/refunds.
