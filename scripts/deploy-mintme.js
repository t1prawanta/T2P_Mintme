const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying T2PRAWANTA Bridge contracts to MintMe...");

  // Get the contract factory
  const T2PBridgeLock = await hre.ethers.getContractFactory("T2PBridgeLock");

  // Deploy with T2PRAWANTA token address
  const T2P_TOKEN_ADDRESS = "0x318059eb1254ad209bcc0950451197333cef650c";
  
  console.log("📋 Deploying T2PBridgeLock with token address:", T2P_TOKEN_ADDRESS);
  
  const bridgeLock = await T2PBridgeLock.deploy(T2P_TOKEN_ADDRESS);
  await bridgeLock.deployed();

  console.log("✅ T2PBridgeLock deployed to:", bridgeLock.address);
  console.log("🔗 Transaction hash:", bridgeLock.deployTransaction.hash);

  // Verify contract info
  const contractInfo = await bridgeLock.getContractInfo();
  console.log("📊 Contract Info:");
  console.log("  Token Address:", contractInfo.tokenAddress);
  console.log("  Bridge Fee:", contractInfo.currentFee.toString(), "basis points");
  console.log("  Is Paused:", contractInfo.isPaused);

  // Save deployment info
  const deploymentInfo = {
    network: "mintme",
    contractName: "T2PBridgeLock",
    contractAddress: bridgeLock.address,
    tokenAddress: T2P_TOKEN_ADDRESS,
    deploymentBlock: bridgeLock.deployTransaction.blockNumber,
    deploymentHash: bridgeLock.deployTransaction.hash,
    timestamp: new Date().toISOString()
  };

  console.log("\n📝 Deployment Summary:");
  console.log(JSON.stringify(deploymentInfo, null, 2));
  
  console.log("\n⚠️  Next Steps:");
  console.log("1. Verify the contract on MintMe explorer");
  console.log("2. Update frontend environment variables");
  console.log("3. Fund the bridge with initial liquidity");
  console.log("4. Test bridge operations on testnet first");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });
