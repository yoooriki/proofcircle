const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const artifactPath = path.join(
  root,
  "artifacts",
  "contracts",
  "ProofCircle.sol",
  "ProofCircle.json",
);
const outputDirectory = path.join(root, "lib", "generated");
const outputPath = path.join(outputDirectory, "proofCircleAbi.ts");

if (!fs.existsSync(artifactPath)) {
  throw new Error("ProofCircle artifact not found. Run `pnpm hardhat compile` first.");
}

const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
fs.mkdirSync(outputDirectory, { recursive: true });
fs.writeFileSync(
  outputPath,
  `// Generated from Hardhat artifact. Do not edit manually.\nexport const proofCircleAbi = ${JSON.stringify(
    artifact.abi,
    null,
    2,
  )} as const;\n`,
);

console.log(`Generated ${path.relative(root, outputPath)}`);
