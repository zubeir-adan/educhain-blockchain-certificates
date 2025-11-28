const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying EduChainV2...");
  console.log("⚠️  This is the UPDATED version with student ADDRESS support");
  console.log("");

  const EduChainV2 = await hre.ethers.getContractFactory("EduChainV2");
  const eduChainV2 = await EduChainV2.deploy();

  await eduChainV2.waitForDeployment();

  const contractAddress = eduChainV2.target;

  console.log(`✅ EduChainV2 deployed at: ${contractAddress}`);
  console.log("");
  console.log("📋 IMPORTANT - Save these details:");
  console.log("━".repeat(60));
  console.log(`Contract Address: ${contractAddress}`);
  console.log(`Network: Sepolia Testnet`);
  console.log(`Deployer: ${(await hre.ethers.provider.getSigner()).address}`);
  console.log("━".repeat(60));
  console.log("");
  console.log("🔗 View on Etherscan:");
  console.log(`https://sepolia.etherscan.io/address/${contractAddress}`);
  console.log("");
  console.log("📝 Next Steps:");
  console.log("1. Update frontend/shared/contract-config.js with new address");
  console.log("2. Copy ABI from artifacts/contracts/EduChainV2.sol/EduChainV2.json");
  console.log("3. Test the contract with test-contract.js");
  console.log("");
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});
