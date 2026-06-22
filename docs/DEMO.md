# ProofCircle — 3-minute demo

## Preparation

- Deploy `ProofCircle` to Arbitrum Sepolia.
- Put the address in `NEXT_PUBLIC_PROOF_CIRCLE_ADDRESS`.
- Prepare three funded test wallets:
  - Alice — Circle owner and task creator
  - Bob — contributor
  - Carol — peer verifier
- For a rewarded demo, deploy or select a standard test ERC-20 and give Alice
  tokens. A zero-reward task also demonstrates the complete reputation loop.

## Demo flow

### 0:00 — The problem

“Web3 communities coordinate in chat, track work in spreadsheets, and pay from
multisigs. The contributor’s proof of work does not travel with them.”

### 0:20 — Create the trust boundary

1. Connect Alice on Arbitrum Sepolia.
2. Select **Create Circle**.
3. Name it `Arbitrum Dubai Builders`.
4. Set the verification threshold to `1`.
5. Select a reward token or use the zero address.
6. Invite Bob and Carol from **Invite member**.
7. Select **Fund treasury**, approve test USDC, and deposit `250`.

Point out that membership and the verification policy are onchain.

### 0:55 — Fund meaningful work

1. Select **Create task**.
2. Enter:
   - title: `Ship the Dubai onboarding kit`
   - category: `Content`
   - reward: `250` when using test USDC
3. Choose **Circle treasury** as the funding source.
4. Confirm task creation.

The task immediately appears under **Latest onchain tasks**.

### 1:30 — Produce proof

1. Switch to Bob.
2. Click **Claim** on the task card.
3. Click **Submit proof**.
4. Submit an IPFS or HTTPS URL containing the work.

The card moves from `Open` to `In progress` to `In review`.

### 2:05 — Verify and settle

1. Switch to Carol.
2. Click **Verify**.
3. Confirm the transaction.

The task becomes `Completed`, Bob receives the exact escrowed reward, and the
connected-wallet proof score increases.

### 2:35 — Close

“ProofCircle turns collaboration into portable reputation. Arbitrum makes the
small, frequent coordination transactions cheap enough to happen where the work
actually happens.”

## Fallback demo

If a public RPC or faucet is unavailable, run:

```bash
pnpm test
```

The first contract test executes the same full lifecycle and proves reward
settlement and attestation issuance.
