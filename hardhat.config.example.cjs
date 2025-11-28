/**
require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

 @type import('hardhat/config').HardhatUserConfig 
module.exports = {
  solidity: "0.8.27",
  networks: {
    sepolia: {
      url: process.env.SEPOLIA_URL || "",
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY || "",
  },
};

// Instructions:
// 1. Copy this file to hardhat.config.cjs
// 2. Create .env file with your actual keys
// 3. Never commit hardhat.config.cjs or .env to git
'@ | Out-File -FilePath hardhat.config.example.cjs -Encoding UTF8
*/