# ProofCircle — Complete Build README

> Build reputation through verified action.

ProofCircle is an onchain collaboration network where Web3 communities convert completed work into portable, verifiable reputation.

This repository should become a complete hackathon-ready product, not only a contract demo. The final project must let a judge or user run one full loop:

```text
Connect wallet
→ Create Circle
→ Add members
→ Fund treasury or approve task reward
→ Create task
→ Claim task
→ Submit proof
→ Peer verify contribution
→ Complete task
→ Release reward
→ Issue address-bound attestation
→ Update reputation
→ Show leaderboard/profile/graph
```

---

## 1. Product Positioning

### Problem

Most Web3 communities have the same collaboration problem:

- They cannot easily know who actually contributed.
- They cannot easily trust unknown builders.
- Contributions are scattered across GitHub, Notion, Discord, Farcaster, and wallets.
- Reward distribution is often manual, opaque, and easy to dispute.
- SocialFi usually rewards attention, not useful work.

### Solution

ProofCircle rewards verified action.

A community creates a Circle, publishes tasks, verifies completed work, releases rewards, and records contribution attestations. Over time, users build address-bound reputation based on what they actually did.

### Core Thesis

Traditional SocialFi rewards attention.  
ProofCircle rewards contribution.

---

## 2. Current Implementation Direction

The project currently uses a smart-contract-backed architecture:

- `contracts/ProofCircle.sol` is the protocol backend.
- The frontend uses Next.js, Wagmi, Viem, and wallet transactions.
- Circle and task metadata can be stored as inline JSON for MVP.
- Proof links can be IPFS or HTTP(S).
- Rewarded tasks require ERC-20 approval before task creation.
- Rewards are escrowed exactly.
- Fee-on-transfer tokens should be rejected so contributors receive the advertised amount.
- Circle treasury supports ERC-20 funding and treasury-backed tasks.

Do not replace this with a traditional database backend for the MVP.

The MVP backend is the deployed Arbitrum Sepolia smart contract.

---

## 3. Final Deliverable

Codex should turn this repository into a complete landed project with:

1. Working Next.js frontend
2. Wallet connection
3. Arbitrum Sepolia support
4. Contract deployment scripts
5. Contract tests
6. Frontend contract interactions
7. Good Web3 product UI
8. Complete demo data and demo flow
9. README and documentation
10. Hackathon pitch-ready walkthrough

The project is complete only when a user can run it locally, connect a wallet, deploy or configure a contract address, and complete the full ProofCircle workflow.

---

## 4. Tech Stack

### Frontend

- Next.js
- TypeScript
- Tailwind CSS
- Wagmi
- Viem
- RainbowKit or a clean wallet connector
- React Flow or a simple graph component for collaboration graph

### Smart Contract

- Solidity
- Hardhat
- OpenZeppelin
- Arbitrum Sepolia

### Optional for MVP

- IPFS can be mocked with inline JSON or URL fields.
- AI matching can be rule-based before connecting to a real LLM.
- The Graph is not required for MVP.
- Farcaster is not required for MVP.
- Stylus is not required for MVP.

---

## 5. MVP Scope

### Must Have

The MVP must include:

- Wallet login
- Create Circle
- Add member
- Fund Circle treasury
- Withdraw unlocked treasury funds
- Create wallet-funded task
- Create treasury-funded task
- ERC-20 approve flow
- Claim task
- Submit proof URL
- Peer verify task
- Auto-complete task when threshold is reached
- Release reward
- Issue non-transferable/address-bound attestation
- Update reputation
- Show latest tasks
- Show connected wallet attestation count
- Show Circle treasury balance
- Show Circle members
- Show profile/reputation
- Show leaderboard
- Show demo-ready walkthrough page or panel

### Should Have

- Collaboration graph
- AI collaborator recommendation using rule-based scoring
- Clean landing page
- Strong hackathon story
- Frontend loading/error/success states
- Contract event list in docs
- Clear deployment guide

### Not Required for MVP

- Real database
- Production indexer
- Complex DAO governance
- Dispute court
- Farcaster integration
- Stylus reputation engine
- Full IPFS upload flow
- Mobile app
- Multi-chain support
- Real USDC mainnet deployment

---

## 6. User Roles

### Circle Owner

Can:

- Create Circle
- Add members
- Fund treasury
- Withdraw unlocked treasury funds
- Create treasury-backed task
- Create personal wallet-funded task
- Verify other members' submitted work

### Circle Member

Can:

- Create personal wallet-funded task
- Claim open tasks
- Submit proof for claimed tasks
- Verify other members' submitted work

Cannot:

- Verify their own work
- Verify the same task twice
- Spend treasury unless owner

### Contributor

A contributor is the member who claims and completes a task.

Receives:

- Reward
- REP
- Contribution attestation

---

## 7. Core Business Flow

```mermaid
stateDiagram-v2
  [*] --> CircleCreated: createCircle
  CircleCreated --> MemberAdded: addMember
  MemberAdded --> TreasuryFunded: fundCircle optional
  TreasuryFunded --> TaskOpen: createTask or createTreasuryTask
  TaskOpen --> TaskClaimed: claimTask
  TaskClaimed --> ProofSubmitted: submitWork
  ProofSubmitted --> Verified: verifyContribution
  Verified --> Completed: threshold reached
  Completed --> RewardReleased: transfer escrowed reward
  RewardReleased --> Attested: create address-bound attestation
  Attested --> ReputationUpdated: add REP
```

Task state lifecycle:

| State | Meaning | Next Action |
| --- | --- | --- |
| `Open` | Task is available | Member claims or creator cancels |
| `Claimed` | Contributor accepted task | Contributor submits proof |
| `Submitted` | Proof submitted | Other members verify |
| `Completed` | Threshold reached | Reward, REP, attestation issued |
| `Cancelled` | Open task cancelled | Reward refunded |

---

## 8. Smart Contract Requirements

The existing `ProofCircle.sol` should remain the core protocol contract unless there is a strong reason to split it.

### Required Data Models

#### Circle

```solidity
struct Circle {
    address owner;
    address rewardToken;
    string metadataURI;
    uint32 verificationThreshold;
    uint64 memberCount;
}
```

#### Task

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

#### Attestation

```solidity
struct Attestation {
    uint256 circleId;
    uint256 taskId;
    uint64 issuedAt;
    string metadataURI;
}
```

### Required Write Functions

| Function | Requirement |
| --- | --- |
| `createCircle(metadataURI, rewardToken, verificationThreshold)` | Any wallet can create a Circle. Creator becomes owner and first member. |
| `addMember(circleId, member)` | Only Circle owner can add members. |
| `fundCircle(circleId, amount)` | Anyone can deposit the Circle ERC-20 token into treasury. |
| `withdrawCircleFunds(circleId, recipient, amount)` | Only Circle owner can withdraw unlocked treasury funds. |
| `createTask(circleId, metadataURI, reward)` | Circle member creates wallet-funded task. Reward must be escrowed. |
| `createTreasuryTask(circleId, metadataURI, reward)` | Circle owner creates treasury-backed task. Treasury balance must be locked. |
| `claimTask(taskId)` | Circle member claims open task. |
| `submitWork(taskId, proofURI)` | Assigned contributor submits proof. |
| `verifyContribution(taskId)` | Another Circle member verifies. |
| `cancelTask(taskId)` | Task creator cancels only if task is still open. |

### Required Read Functions

| Function | Requirement |
| --- | --- |
| `circleCount()` | Total Circles |
| `taskCount()` | Total tasks |
| `circles(circleId)` | Circle data |
| `tasks(taskId)` | Task data |
| `isMember(circleId, wallet)` | Membership check |
| `memberAt(circleId, index)` | Enumerable member lookup |
| `treasuryBalance(circleId)` | Available treasury balance |
| `treasuryFundedTask(taskId)` | Whether task is treasury-backed |
| `hasVerified(taskId, wallet)` | Verification check |
| `attestationCount(wallet)` | Wallet attestation count |
| `attestationAt(wallet, index)` | Wallet attestation item |
| `reputation(wallet)` | REP score |
| `contributorCount()` | Number of contributors |
| `contributorAt(index)` | Contributor lookup |

### Contract Safety Rules

The contract must enforce:

- Only Circle members can claim tasks.
- Only the assigned contributor can submit work.
- Contributors cannot verify their own work.
- A verifier can only verify a task once.
- Only Circle members can verify.
- Only task creator can cancel open task.
- Claimed or submitted tasks cannot be cancelled.
- Completed tasks cannot be modified.
- Treasury-funded rewards cannot be withdrawn while locked in tasks.
- ERC-20 escrow must transfer the exact reward amount.
- Fee-on-transfer tokens must be rejected.
- Zero reward tasks should be supported if useful for reputation-only tasks.
- Verification threshold must be greater than zero.
- Prefer preventing threshold values that are impossible to satisfy.

### Required Events

The contract should emit:

```solidity
event CircleCreated(...);
event MemberAdded(...);
event TreasuryFunded(...);
event TreasuryWithdrawn(...);
event TaskCreated(...);
event TaskClaimed(...);
event WorkSubmitted(...);
event TaskCancelled(...);
event ContributionVerified(...);
event ContributionAttested(...);
```

---

## 9. Smart Contract Test Requirements

Add or improve tests for:

### Circle

- Creates Circle successfully.
- Creator becomes owner.
- Creator becomes first member.
- Non-owner cannot add member.
- Owner can add member.
- Duplicate member behavior is handled.

### Treasury

- Anyone can fund treasury.
- Only owner can withdraw unlocked funds.
- Cannot withdraw locked task rewards.
- Treasury task locks reward.
- Cancelled open treasury task unlocks funds.

### Task

- Member can create task.
- Non-member cannot create task.
- Reward is escrowed.
- Fee-on-transfer token is rejected.
- Member can claim open task.
- Non-member cannot claim task.
- Cannot claim already claimed task.
- Contributor can submit proof.
- Non-contributor cannot submit proof.
- Contributor cannot verify own task.
- Member cannot verify twice.
- Verification below threshold does not complete task.
- Verification reaching threshold completes task.
- Completed task releases exact reward.
- Completed task issues attestation.
- Completed task adds REP.
- Creator can cancel open task.
- Cannot cancel claimed task.
- Cannot cancel completed task.

### REP and Attestation

- Attestation count increases.
- Attestation data is retrievable.
- Reputation increases by expected amount.
- Contributor index updates for first-time contributor.

---

## 10. Frontend Information Architecture

Build this as a real product, not a single ugly demo panel.

### Route Structure

```text
app/
  page.tsx
  dashboard/
    page.tsx
  circles/
    page.tsx
    create/
      page.tsx
    [circleId]/
      page.tsx
      members/
        page.tsx
      tasks/
        create/
          page.tsx
        [taskId]/
          page.tsx
      treasury/
        page.tsx
      leaderboard/
        page.tsx
      graph/
        page.tsx
  profile/
    [address]/
      page.tsx
  demo/
    page.tsx
```

### Component Structure

```text
components/
  layout/
    AppShell.tsx
    Navbar.tsx
    Sidebar.tsx
    PageHeader.tsx
  wallet/
    WalletConnectButton.tsx
    NetworkGuard.tsx
  circle/
    CircleCard.tsx
    CircleForm.tsx
    CircleMembers.tsx
    CircleStats.tsx
  task/
    TaskCard.tsx
    TaskForm.tsx
    TaskStatusBadge.tsx
    TaskLifecycle.tsx
    ProofSubmitForm.tsx
    VerificationPanel.tsx
  treasury/
    TreasuryPanel.tsx
    FundTreasuryForm.tsx
    WithdrawTreasuryForm.tsx
    RewardHistory.tsx
  reputation/
    ReputationBadge.tsx
    LeaderboardTable.tsx
    AttestationCard.tsx
  graph/
    CollaborationGraph.tsx
  ai/
    AIRecommendationPanel.tsx
  demo/
    DemoChecklist.tsx
    DemoScript.tsx
```

### Lib Structure

```text
lib/
  proofCircle.ts
  wagmi.ts
  chains.ts
  format.ts
  metadata.ts
  aiMatch.ts
  mockData.ts
  constants.ts
  validation.ts
hooks/
  useProofCircleReads.ts
  useProofCircleWrites.ts
  useTokenApproval.ts
  useCircle.ts
  useTask.ts
```

---

## 11. Frontend Pages

### Home Page `/`

Purpose:

- Explain the product in 10 seconds.
- Send user to dashboard or circles.

Must show:

- Hero title
- Product thesis
- Main workflow
- CTA buttons
- Feature cards
- Network/reputation visual feel

Suggested copy:

```text
ProofCircle
Onchain reputation for verified contribution.

Create Circles, publish tasks, verify completed work,
issue address-bound attestations, and distribute rewards fairly.
```

### Dashboard `/dashboard`

Must show:

- Connected wallet
- Current network
- Total Circles
- Total tasks
- User attestation count
- User REP
- Latest five tasks
- Quick actions:
  - Create Circle
  - Create Task
  - Fund Treasury
  - View Profile

### Circle List `/circles`

Must show:

- All available Circles
- Circle ID
- Metadata title
- Owner
- Reward token
- Verification threshold
- Member count
- Treasury balance
- Enter Circle button

Because contract metadata may be inline JSON, add a helper parser:

```ts
parseMetadataURI(metadataURI)
```

It should support:

- Plain text
- Inline JSON
- HTTP URL
- IPFS URL

### Create Circle `/circles/create`

Form fields:

- Circle name
- Description
- Reward token address
- Verification threshold

On submit:

1. Convert name/description into inline JSON metadata.
2. Call `createCircle`.
3. Show transaction status.
4. Redirect to Circle detail after success.

### Circle Detail `/circles/[circleId]`

Must show:

- Circle metadata
- Owner
- Members
- Treasury balance
- Verification threshold
- Create task button
- Add member form if owner
- Latest tasks in this Circle
- Links to treasury, leaderboard, graph

### Task Detail `/circles/[circleId]/tasks/[taskId]`

Must show:

- Task metadata
- Task state
- Creator
- Contributor
- Reward
- Proof link
- Verification count
- Threshold
- Whether connected wallet can act

Action states:

- If open and member: show Claim button.
- If claimed by connected wallet: show Submit Proof form.
- If submitted and connected wallet is eligible verifier: show Verify button.
- If open and creator: show Cancel button.
- If completed: show attestation/reward success state.

### Treasury `/circles/[circleId]/treasury`

Must show:

- Treasury token
- Treasury balance
- Fund treasury form
- Withdraw unlocked funds form for owner
- Treasury-backed task CTA
- Explanation of locked vs available funds if available

### Leaderboard `/circles/[circleId]/leaderboard`

For MVP, global contract contributor data can be shown if Circle-level ranking is not indexed.

Must show:

- Rank
- Wallet
- REP
- Attestation count
- Profile link

### Profile `/profile/[address]`

Must show:

- Wallet address
- REP
- Attestation count
- Attestations list
- Completed task references
- Contribution history

### Graph `/circles/[circleId]/graph`

MVP can use mock/enriched frontend data if contract reads are limited.

Must show:

- Circle node
- Member nodes
- Task nodes
- Edges for claim/verify/complete

### Demo `/demo`

A guided checklist for judges:

1. Connect wallet.
2. Create Circle.
3. Add second/third wallet as members.
4. Fund treasury or approve reward token.
5. Create task.
6. Claim task.
7. Submit proof.
8. Verify from another member.
9. Complete task.
10. Check profile, REP, attestation, leaderboard.

---

## 12. UI/UX Requirements

Do not make the UI look like a default admin dashboard.

Use a polished Web3 builder-network style.

### Visual Direction

- Dark mode first
- Deep navy / black background
- Violet / blue gradients
- Cyan or green accents
- Glassmorphism cards
- Soft borders
- Rounded panels
- Network graph visual language
- Status badges
- Timeline/stepper for task lifecycle

### Product Feel

It should feel like:

- Onchain reputation graph
- Builder collaboration console
- DAO contribution dashboard
- Hackathon-ready Web3 product

### Important UX Details

Every transaction button must show:

- Disabled state when wallet is not connected
- Wrong network warning
- Approval required state
- Transaction pending state
- Success state
- Error state with readable message
- Link to explorer if tx hash exists

---

## 13. ERC-20 Approval Flow

For wallet-funded tasks:

1. Read token decimals.
2. Parse human amount.
3. Read allowance.
4. If allowance < reward:
   - show Approve button
   - send `approve(PROOF_CIRCLE_ADDRESS, reward)`
   - wait for confirmation
5. Then show Create Task button.

For treasury funding:

1. Read token decimals.
2. Parse amount.
3. Read allowance.
4. Approve if needed.
5. Call `fundCircle`.

Do not ask the user to approve unlimited amount in MVP unless clearly explained. Prefer exact amount approval.

---

## 14. Metadata Handling

Because IPFS is optional for MVP, use inline JSON metadata.

### Circle Metadata

```json
{
  "name": "Arbitrum Builder Circle",
  "description": "A builder community for Arbitrum projects.",
  "tags": ["arbitrum", "builders", "hackathon"]
}
```

### Task Metadata

```json
{
  "title": "Build task detail page",
  "description": "Create a clean task detail page with proof submission and verification status.",
  "skills": ["frontend", "nextjs", "wagmi"],
  "deadline": "2026-07-01",
  "proofType": "github"
}
```

### Attestation Metadata

```json
{
  "title": "Completed task: Build task detail page",
  "description": "Contribution verified by Circle members.",
  "proofURI": "https://github.com/example/pr/1"
}
```

Implement helpers:

```ts
export function encodeInlineMetadata(data: unknown): string;
export function decodeInlineMetadata(uri: string): Record<string, unknown>;
export function getDisplayTitle(metadataURI: string, fallback: string): string;
```

---

## 15. AI Collaborator Match

MVP can be rule-based.

Create `lib/aiMatch.ts`.

Input:

- Users
- Skills
- Reputation
- Completed tasks
- Current task required skills

Output:

- Top recommended collaborators
- Match score
- Matched skills
- Explanation

Example:

```ts
export function recommendCollaborators(users, task) {
  return users
    .map((user) => {
      const matchedSkills = user.skills.filter((skill) =>
        task.requiredSkills.includes(skill)
      );

      const score =
        matchedSkills.length * 10 +
        user.completedTasks * 5 +
        user.reputation * 0.2;

      return {
        ...user,
        matchedSkills,
        matchScore: score,
        reason: `${matchedSkills.length} skill matches, ${user.completedTasks} completed tasks, ${user.reputation} REP`
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);
}
```

Show this on the task detail page.

---

## 16. Environment Variables

Create `.env.example`:

```env
NEXT_PUBLIC_CHAIN_ID=421614
NEXT_PUBLIC_PROOF_CIRCLE_ADDRESS=
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=

ARBITRUM_SEPOLIA_RPC_URL=
DEPLOYER_PRIVATE_KEY=
ARBISCAN_API_KEY=
```

Rules:

- Never commit real private keys.
- App must still run in mock/read-only mode if no contract address is configured.
- If no `NEXT_PUBLIC_PROOF_CIRCLE_ADDRESS`, show setup instructions in UI.

---

## 17. Local Development

Install:

```bash
pnpm install
```

Start frontend:

```bash
pnpm dev
```

Run tests:

```bash
pnpm test
```

Build:

```bash
pnpm build
```

Lint:

```bash
pnpm lint
```

If `pnpm lint` is not configured, add it.

---

## 18. Deploy to Arbitrum Sepolia

1. Copy env:

```bash
cp .env.example .env.local
```

2. Fill:

```env
ARBITRUM_SEPOLIA_RPC_URL=
DEPLOYER_PRIVATE_KEY=
```

3. Deploy:

```bash
pnpm deploy:sepolia
```

4. Copy printed contract address into:

```env
NEXT_PUBLIC_PROOF_CIRCLE_ADDRESS=
```

5. Restart frontend:

```bash
pnpm dev
```

6. Open the app and complete the demo flow.

---

## 19. Suggested Package Scripts

Ensure `package.json` includes:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "lint": "next lint",
    "test": "hardhat test",
    "compile": "hardhat compile",
    "deploy:sepolia": "hardhat run scripts/deploy.ts --network arbitrumSepolia"
  }
}
```

If the project uses JavaScript deployment scripts instead of TypeScript, adjust the deploy script accordingly.

---

## 20. Hardhat Network Config

Ensure `hardhat.config` includes Arbitrum Sepolia.

Use env variables.

Do not hardcode private keys.

```ts
networks: {
  arbitrumSepolia: {
    url: process.env.ARBITRUM_SEPOLIA_RPC_URL || "",
    accounts: process.env.DEPLOYER_PRIVATE_KEY
      ? [process.env.DEPLOYER_PRIVATE_KEY]
      : []
  }
}
```

---

## 21. Demo Data

Add mock data for frontend fallback and demo mode.

### Mock Users

```ts
export const mockUsers = [
  {
    address: "0xA100000000000000000000000000000000000001",
    name: "Alice",
    skills: ["frontend", "nextjs", "wagmi", "design"],
    reputation: 860,
    completedTasks: 7
  },
  {
    address: "0xB200000000000000000000000000000000000002",
    name: "Bob",
    skills: ["solidity", "hardhat", "security"],
    reputation: 1020,
    completedTasks: 9
  },
  {
    address: "0xC300000000000000000000000000000000000003",
    name: "Carol",
    skills: ["research", "defi", "writing"],
    reputation: 640,
    completedTasks: 5
  }
];
```

### Mock Circles

```ts
export const mockCircles = [
  {
    id: "1",
    name: "Arbitrum Builder Circle",
    description: "A community for builders creating apps on Arbitrum.",
    members: 18,
    taskCount: 12,
    treasuryBalance: "1,250 USDC"
  },
  {
    id: "2",
    name: "AI Agent Study Circle",
    description: "Learn, build, and ship AI agent projects together.",
    members: 24,
    taskCount: 16,
    treasuryBalance: "800 USDC"
  },
  {
    id: "3",
    name: "DeFi Research Circle",
    description: "Collaborative research on protocols, yield, and risk.",
    members: 11,
    taskCount: 7,
    treasuryBalance: "420 USDC"
  }
];
```

### Mock Tasks

```ts
export const mockTasks = [
  {
    id: "1",
    circleId: "1",
    title: "Build the task detail page",
    description: "Create a clean task detail page with proof submission and confirmations.",
    rewardAmount: "50",
    rewardToken: "USDC",
    requiredSkills: ["frontend", "nextjs", "tailwind"],
    status: "open"
  },
  {
    id: "2",
    circleId: "1",
    title: "Write ProofCircle contract tests",
    description: "Add tests for task claim, proof submission, peer verification, reward release, and attestation.",
    rewardAmount: "80",
    rewardToken: "USDC",
    requiredSkills: ["solidity", "hardhat", "testing"],
    status: "claimed"
  },
  {
    id: "3",
    circleId: "2",
    title: "Create AI collaborator matching logic",
    description: "Build a rule-based recommender using skills and reputation.",
    rewardAmount: "60",
    rewardToken: "USDC",
    requiredSkills: ["typescript", "ai", "ranking"],
    status: "submitted"
  }
];
```

---

## 22. Implementation Plan for Codex

Follow this exact order.

### Step 1 — Audit Current Repository

1. Inspect current file structure.
2. Confirm package manager.
3. Confirm Next.js version.
4. Confirm Hardhat setup.
5. Confirm contract compile status.
6. Confirm tests status.
7. Do not rewrite everything if current code works.

Output a short audit summary before editing.

### Step 2 — Make Project Run

1. Fix install errors.
2. Fix TypeScript errors.
3. Fix build errors.
4. Fix missing env example.
5. Ensure `pnpm dev` works.
6. Ensure `pnpm test` works.

### Step 3 — Improve Product UI

1. Replace single basic panel with product pages.
2. Add polished layout.
3. Add route structure.
4. Add cards, stats, task lifecycle, and CTA buttons.
5. Add demo mode if no contract address is configured.

### Step 4 — Improve Contract Integration

1. Ensure ABI matches deployed contract.
2. Centralize contract config.
3. Add hooks for reads/writes.
4. Add approval flow.
5. Add transaction status handling.
6. Add explorer links.

### Step 5 — Add Missing Features

Implement:

- Treasury withdrawal UI
- Circle member management UI
- Profile page
- Leaderboard page
- Task detail page
- AI recommendation panel
- Collaboration graph
- Demo walkthrough page

### Step 6 — Improve Tests

Add all required contract tests from this README.

### Step 7 — Improve Documentation

Update:

- README
- `.env.example`
- `docs/PRODUCT.md`
- `docs/DEMO.md`
- `docs/ARCHITECTURE.md`
- `docs/SUBMISSION.md`
- `docs/COMPLETION.md`

### Step 8 — Final Verification

Run:

```bash
pnpm install
pnpm lint
pnpm test
pnpm build
```

Fix all errors.

---

## 23. Acceptance Criteria

The project is accepted only if all of the following are true:

### Local

- `pnpm install` succeeds.
- `pnpm dev` starts the app.
- `pnpm test` passes.
- `pnpm build` succeeds.
- `.env.example` exists.
- App does not crash when no contract address is configured.

### Frontend

- User can connect wallet.
- User can see network status.
- User can create Circle.
- Owner can add member.
- User can fund treasury.
- Owner can withdraw unlocked treasury.
- Member can create task.
- Owner can create treasury task.
- Member can claim task.
- Contributor can submit proof.
- Eligible member can verify.
- Completed task updates UI.
- Profile shows reputation and attestations.
- Leaderboard works.
- Demo page explains flow.

### Contract

- Circle creation works.
- Membership works.
- Treasury funding works.
- Treasury withdrawal respects locked funds.
- Wallet-funded task escrow works.
- Treasury-funded task escrow works.
- Claim/submit/verify/complete flow works.
- Exact reward is released.
- Attestation is created.
- REP is updated.
- Fee-on-transfer token is rejected.
- Duplicate verification is blocked.
- Self-verification is blocked.
- Unauthorized actions are blocked.

### Hackathon Demo

A judge can understand within 3 minutes:

1. What problem ProofCircle solves.
2. Why it is better than attention-based SocialFi.
3. How contribution proof works.
4. How rewards are distributed.
5. How reputation becomes portable.

---

## 24. Demo Script

Use this script during judging.

```text
1. This is ProofCircle, an onchain reputation network for verified contribution.

2. Instead of rewarding posts or followers, ProofCircle rewards completed work.

3. I connect my wallet and create an Arbitrum Builder Circle.

4. I add members who can claim and verify work.

5. I fund the Circle treasury with an ERC-20 reward token.

6. I create a task, for example: build a task detail page, with a 50 USDC reward.

7. A member claims the task.

8. The contributor submits a proof link, such as a GitHub PR or demo URL.

9. Other Circle members verify the work.

10. When the verification threshold is reached, the contract automatically completes the task.

11. The contributor receives the exact escrowed reward.

12. ProofCircle issues an address-bound contribution attestation.

13. The contributor's reputation score increases.

14. The profile, leaderboard, and collaboration graph now show verified contribution history.

15. This creates a trust layer for DAOs, hackathon teams, open-source communities, and Web3 learning groups.
```

---

## 25. Hackathon Submission Copy

### Short Description

ProofCircle is an onchain collaboration network that turns completed work into portable reputation. Communities create Circles, publish tasks, verify contributions, issue address-bound attestations, and distribute ERC-20 rewards from community treasuries.

### Long Description

Most Web3 communities struggle to identify trustworthy contributors and distribute rewards fairly. SocialFi usually rewards attention, but attention does not prove contribution.

ProofCircle solves this by creating a task-based collaboration layer. A community creates a Circle, members publish and claim tasks, contributors submit proof, peers verify the work, and the contract releases rewards while recording address-bound attestations and reputation.

The MVP runs on Arbitrum Sepolia and demonstrates a complete contribution loop: Circle creation, member management, task escrow, proof submission, peer verification, reward release, attestation issuance, and reputation tracking.

### Why Arbitrum

ProofCircle needs low-cost, frequent transactions for contribution verification, attestations, and small community rewards. Arbitrum is a strong fit because the product depends on affordable onchain interactions and can later graduate from Arbitrum Sepolia to Arbitrum One.

---

## 26. Future Roadmap

After MVP:

1. Add task deadlines.
2. Add claim expiration and reassignment.
3. Add proof rejection and revision.
4. Add dispute arbitration.
5. Add member removal.
6. Add Circle ownership transfer.
7. Add configurable REP rules.
8. Add GitHub proof verification.
9. Add Farcaster integration.
10. Add IPFS upload.
11. Add event indexer.
12. Add The Graph subgraph.
13. Add EIP-2612 Permit.
14. Add cross-Circle reputation.
15. Add anti-Sybil mechanisms.
16. Add Stylus-based advanced reputation scoring.

---

## 27. Codex Instruction

Codex, implement this project as a complete hackathon MVP.

Do not only polish the README. Make the repository run.

Priority order:

1. Make current code install, test, and build.
2. Preserve working contract logic.
3. Improve the frontend into a real product.
4. Add missing UI flows.
5. Add robust transaction handling.
6. Add tests.
7. Add documentation.
8. Verify everything with commands.

Do not over-engineer. Do not add a traditional backend. Do not replace the onchain architecture. Keep the MVP focused on the complete verified contribution loop.
