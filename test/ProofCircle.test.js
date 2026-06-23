const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ProofCircle", function () {
  async function deployFixture() {
    const [owner, contributor, verifierOne, verifierTwo] =
      await ethers.getSigners();
    const Token = await ethers.getContractFactory("MockToken");
    const token = await Token.deploy();
    const ProofCircle = await ethers.getContractFactory("ProofCircle");
    const proofCircle = await ProofCircle.deploy();

    const reward = 250_000_000n;
    await token.mint(owner.address, reward);
    await token.connect(owner).approve(await proofCircle.getAddress(), reward);
    await proofCircle.createCircle("ipfs://circle", await token.getAddress(), 2);
    await proofCircle.addMember(1, contributor.address);
    await proofCircle.addMember(1, verifierOne.address);
    await proofCircle.addMember(1, verifierTwo.address);

    return {
      proofCircle,
      token,
      owner,
      contributor,
      verifierOne,
      verifierTwo,
      reward,
    };
  }

  it("creates a Circle with the creator as owner and first member", async function () {
    const [owner] = await ethers.getSigners();
    const ProofCircle = await ethers.getContractFactory("ProofCircle");
    const proofCircle = await ProofCircle.deploy();

    await proofCircle.createCircle("ipfs://circle", ethers.ZeroAddress, 1);
    const circle = await proofCircle.circles(1);

    expect(circle.owner).to.equal(owner.address);
    expect(circle.memberCount).to.equal(1);
    expect(await proofCircle.isMember(1, owner.address)).to.equal(true);
    expect(await proofCircle.memberAt(1, 0)).to.equal(owner.address);
  });

  it("allows only the owner to add unique members", async function () {
    const [owner, member, outsider] = await ethers.getSigners();
    const ProofCircle = await ethers.getContractFactory("ProofCircle");
    const proofCircle = await ProofCircle.deploy();
    await proofCircle.createCircle("ipfs://circle", ethers.ZeroAddress, 1);

    await expect(
      proofCircle.connect(outsider).addMember(1, member.address),
    ).to.be.revertedWithCustomError(proofCircle, "Unauthorized");
    await proofCircle.connect(owner).addMember(1, member.address);
    await expect(
      proofCircle.connect(owner).addMember(1, member.address),
    ).to.be.revertedWithCustomError(proofCircle, "AlreadyMember");
  });

  it("completes the contribution loop and releases the reward", async function () {
    const {
      proofCircle,
      token,
      owner,
      contributor,
      verifierOne,
      verifierTwo,
      reward,
    } = await deployFixture();

    await proofCircle.connect(owner).createTask(1, "ipfs://task", reward);
    await proofCircle.connect(contributor).claimTask(1);
    await proofCircle.connect(contributor).submitWork(1, "ipfs://proof");
    await proofCircle.connect(verifierOne).verifyContribution(1);

    expect((await proofCircle.tasks(1)).state).to.equal(2);
    expect((await proofCircle.tasks(1)).verificationCount).to.equal(1);

    await expect(proofCircle.connect(verifierTwo).verifyContribution(1))
      .to.emit(proofCircle, "ContributionAttested")
      .withArgs(1, contributor.address, "ipfs://task");

    expect((await proofCircle.tasks(1)).state).to.equal(3);
    expect(await token.balanceOf(contributor.address)).to.equal(reward);
    expect(await proofCircle.attestationCount(contributor.address)).to.equal(1);
    const attestation = await proofCircle.attestationAt(contributor.address, 0);
    expect(attestation.circleId).to.equal(1);
    expect(attestation.taskId).to.equal(1);
    expect(attestation.metadataURI).to.equal("ipfs://task");
    expect(await proofCircle.reputation(contributor.address)).to.equal(100);
    expect(await proofCircle.contributorCount()).to.equal(1);
    expect(await proofCircle.contributorAt(0)).to.equal(contributor.address);
    expect(await proofCircle.memberAt(1, 0)).to.equal(owner.address);
    expect(await proofCircle.memberAt(1, 1)).to.equal(contributor.address);
  });

  it("indexes each contributor only once across multiple completions", async function () {
    const {
      proofCircle,
      token,
      owner,
      contributor,
      verifierOne,
      verifierTwo,
      reward,
    } = await deployFixture();
    await token.mint(owner.address, reward);
    await token.connect(owner).approve(await proofCircle.getAddress(), reward * 2n);

    for (let taskId = 1; taskId <= 2; taskId++) {
      await proofCircle.connect(owner).createTask(1, `ipfs://task-${taskId}`, reward);
      await proofCircle.connect(contributor).claimTask(taskId);
      await proofCircle.connect(contributor).submitWork(taskId, `ipfs://proof-${taskId}`);
      await proofCircle.connect(verifierOne).verifyContribution(taskId);
      await proofCircle.connect(verifierTwo).verifyContribution(taskId);
    }

    expect(await proofCircle.reputation(contributor.address)).to.equal(200);
    expect(await proofCircle.contributorCount()).to.equal(1);
  });

  it("funds a Circle treasury and settles a treasury-backed task", async function () {
    const {
      proofCircle,
      token,
      owner,
      contributor,
      verifierOne,
      verifierTwo,
      reward,
    } = await deployFixture();

    await expect(proofCircle.fundCircle(1, reward))
      .to.emit(proofCircle, "TreasuryFunded")
      .withArgs(1, owner.address, reward);
    expect(await proofCircle.treasuryBalance(1)).to.equal(reward);

    await proofCircle.createTreasuryTask(1, "ipfs://treasury-task", reward);
    expect(await proofCircle.treasuryBalance(1)).to.equal(0);
    expect(await proofCircle.treasuryFundedTask(1)).to.equal(true);

    await proofCircle.connect(contributor).claimTask(1);
    await proofCircle.connect(contributor).submitWork(1, "ipfs://proof");
    await proofCircle.connect(verifierOne).verifyContribution(1);
    await proofCircle.connect(verifierTwo).verifyContribution(1);

    expect(await token.balanceOf(contributor.address)).to.equal(reward);
  });

  it("returns a cancelled treasury task reward to the Circle treasury", async function () {
    const { proofCircle, token, owner, reward } = await deployFixture();
    await proofCircle.fundCircle(1, reward);
    await proofCircle.createTreasuryTask(1, "ipfs://task", reward);

    await proofCircle.cancelTask(1);

    expect(await proofCircle.treasuryBalance(1)).to.equal(reward);
    expect(await token.balanceOf(owner.address)).to.equal(0);
  });

  it("does not allow rewards locked in treasury tasks to be withdrawn", async function () {
    const { proofCircle, owner, reward } = await deployFixture();
    await proofCircle.fundCircle(1, reward);
    await proofCircle.createTreasuryTask(1, "ipfs://locked-task", reward);

    await expect(
      proofCircle.withdrawCircleFunds(1, owner.address, reward),
    ).to.be.revertedWithCustomError(proofCircle, "InsufficientTreasury");
  });

  it("restricts treasury spending and withdrawals to the Circle owner", async function () {
    const { proofCircle, owner, contributor, reward } = await deployFixture();
    await proofCircle.fundCircle(1, reward);

    await expect(
      proofCircle.connect(contributor).createTreasuryTask(1, "ipfs://task", reward),
    ).to.be.revertedWithCustomError(proofCircle, "Unauthorized");
    await expect(
      proofCircle.connect(contributor).withdrawCircleFunds(1, contributor.address, reward),
    ).to.be.revertedWithCustomError(proofCircle, "Unauthorized");

    await proofCircle.withdrawCircleFunds(1, owner.address, reward);
    expect(await proofCircle.treasuryBalance(1)).to.equal(0);
  });

  it("prevents the contributor from verifying their own work", async function () {
    const { proofCircle, owner, contributor, reward } = await deployFixture();
    await proofCircle.connect(owner).createTask(1, "ipfs://task", reward);
    await proofCircle.connect(contributor).claimTask(1);
    await proofCircle.connect(contributor).submitWork(1, "ipfs://proof");

    await expect(
      proofCircle.connect(contributor).verifyContribution(1),
    ).to.be.revertedWithCustomError(proofCircle, "Unauthorized");
  });

  it("rejects tasks whose verification threshold cannot be satisfied", async function () {
    const ProofCircle = await ethers.getContractFactory("ProofCircle");
    const proofCircle = await ProofCircle.deploy();
    await proofCircle.createCircle("ipfs://circle", ethers.ZeroAddress, 1);

    await expect(
      proofCircle.createTask(1, "ipfs://task", 0),
    ).to.be.revertedWithCustomError(proofCircle, "ImpossibleThreshold");
  });

  it("blocks non-members from creating and claiming tasks", async function () {
    const { proofCircle, owner, reward } = await deployFixture();
    const [, , , , outsider] = await ethers.getSigners();

    await expect(
      proofCircle.connect(outsider).createTask(1, "ipfs://task", 0),
    ).to.be.revertedWithCustomError(proofCircle, "Unauthorized");

    await proofCircle.connect(owner).createTask(1, "ipfs://task", reward);
    await expect(
      proofCircle.connect(outsider).claimTask(1),
    ).to.be.revertedWithCustomError(proofCircle, "Unauthorized");
  });

  it("blocks non-contributors from submitting proof", async function () {
    const { proofCircle, owner, contributor, verifierOne, reward } =
      await deployFixture();
    await proofCircle.connect(owner).createTask(1, "ipfs://task", reward);
    await proofCircle.connect(contributor).claimTask(1);

    await expect(
      proofCircle.connect(verifierOne).submitWork(1, "ipfs://wrong"),
    ).to.be.revertedWithCustomError(proofCircle, "Unauthorized");
  });

  it("does not allow an already claimed task to be claimed again", async function () {
    const { proofCircle, owner, contributor, verifierOne, reward } =
      await deployFixture();
    await proofCircle.connect(owner).createTask(1, "ipfs://task", reward);
    await proofCircle.connect(contributor).claimTask(1);

    await expect(
      proofCircle.connect(verifierOne).claimTask(1),
    ).to.be.revertedWithCustomError(proofCircle, "InvalidState");
  });

  it("does not allow a completed task to be cancelled or modified", async function () {
    const {
      proofCircle,
      owner,
      contributor,
      verifierOne,
      verifierTwo,
      reward,
    } = await deployFixture();
    await proofCircle.connect(owner).createTask(1, "ipfs://task", reward);
    await proofCircle.connect(contributor).claimTask(1);
    await proofCircle.connect(contributor).submitWork(1, "ipfs://proof");
    await proofCircle.connect(verifierOne).verifyContribution(1);
    await proofCircle.connect(verifierTwo).verifyContribution(1);

    await expect(
      proofCircle.connect(owner).cancelTask(1),
    ).to.be.revertedWithCustomError(proofCircle, "InvalidState");
    await expect(
      proofCircle.connect(contributor).submitWork(1, "ipfs://replacement"),
    ).to.be.revertedWithCustomError(proofCircle, "Unauthorized");
  });

  it("prevents duplicate verification", async function () {
    const { proofCircle, owner, contributor, verifierOne, reward } =
      await deployFixture();
    await proofCircle.connect(owner).createTask(1, "ipfs://task", reward);
    await proofCircle.connect(contributor).claimTask(1);
    await proofCircle.connect(contributor).submitWork(1, "ipfs://proof");
    await proofCircle.connect(verifierOne).verifyContribution(1);

    await expect(
      proofCircle.connect(verifierOne).verifyContribution(1),
    ).to.be.revertedWithCustomError(proofCircle, "AlreadyVerified");
  });

  it("lets the creator cancel an open task and refunds escrow", async function () {
    const { proofCircle, token, owner, reward } = await deployFixture();
    await proofCircle.connect(owner).createTask(1, "ipfs://task", reward);

    await expect(proofCircle.connect(owner).cancelTask(1))
      .to.emit(proofCircle, "TaskCancelled")
      .withArgs(1);

    expect((await proofCircle.tasks(1)).state).to.equal(4);
    expect(await token.balanceOf(owner.address)).to.equal(reward);
  });

  it("does not let a creator cancel a claimed task", async function () {
    const { proofCircle, owner, contributor, reward } = await deployFixture();
    await proofCircle.connect(owner).createTask(1, "ipfs://task", reward);
    await proofCircle.connect(contributor).claimTask(1);

    await expect(
      proofCircle.connect(owner).cancelTask(1),
    ).to.be.revertedWithCustomError(proofCircle, "InvalidState");
  });

  it("rejects fee-on-transfer tokens that would underfund escrow", async function () {
    const [owner, member] = await ethers.getSigners();
    const FeeToken = await ethers.getContractFactory("MockFeeToken");
    const feeToken = await FeeToken.deploy();
    const ProofCircle = await ethers.getContractFactory("ProofCircle");
    const proofCircle = await ProofCircle.deploy();
    const reward = 100_000_000n;

    await feeToken.mint(owner.address, reward);
    await feeToken.approve(await proofCircle.getAddress(), reward);
    await proofCircle.createCircle(
      "ipfs://circle",
      await feeToken.getAddress(),
      1,
    );
    await proofCircle.addMember(1, member.address);

    await expect(
      proofCircle.createTask(1, "ipfs://task", reward),
    ).to.be.revertedWithCustomError(proofCircle, "UnsupportedToken");
    expect(await feeToken.balanceOf(owner.address)).to.equal(reward);
  });
});
