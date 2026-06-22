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

- `app/` — Next.js product demo
- `components/` — reusable UI
- `contracts/ProofCircle.sol` — core protocol contract
- `test/ProofCircle.test.js` — contract behavior tests
- `docs/PRODUCT.md` — product and hackathon scope
- `docs/DEMO.md` — three-minute judging walkthrough
- `docs/ARCHITECTURE.md` — system and trust model
- `docs/SUBMISSION.md` — ready-to-use HackQuest submission copy
- `docs/COMPLETION.md` — requirement-by-requirement MVP audit

## Local development

```bash
pnpm install
pnpm dev
```

Contract tests:

```bash
pnpm test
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
