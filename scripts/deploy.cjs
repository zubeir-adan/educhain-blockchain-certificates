const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying EduChain...");

  const EduChain = await hre.ethers.getContractFactory("EduChain");
  const eduChain = await EduChain.deploy();

  await eduChain.waitForDeployment();

  console.log(`✅ EduChain deployed at: ${eduChain.target}`);
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});