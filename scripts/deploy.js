const { ethers } = require("hardhat");

async function main() {
  const ProofCircle = await ethers.getContractFactory("ProofCircle");
  const proofCircle = await ProofCircle.deploy();
  await proofCircle.waitForDeployment();

  console.log("ProofCircle:", await proofCircle.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
