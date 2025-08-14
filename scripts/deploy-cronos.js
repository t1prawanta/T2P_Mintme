const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying T2PRAWANTA Bridge contracts to Cronos...");

  // Get the contract factory
  const WrappedT2P = await hre.ethers.getContractFactory("WrappedT2P");

  console.log("📋 Deploying WrappedT2P token contract...");
  
  const wrappedT2P = await WrappedT2P.deploy();
  await wrappedT2P.deployed();

  console.log("✅ WrappedT2P deployed to:", wrappedT2P.address);
  console.log("🔗 Transaction hash:", wrappedT2P.deployTransaction.hash);

  // Get contract stats
  const stats = await wrappedT2P.getStats();
  console.log("📊 Contract Stats:");
  console.log("  Total Supply:", stats.currentTotalSupply.toString());
  console.log("  Total Minted:", stats.totalMintedAmount.toString());
  console.log("  Total Burned:", stats.totalBurnedAmount.toString());
  console.log("  Is Paused:", stats.isPaused);

  // Get token info
  const name = await wrappedT2P.name();
  const symbol = await wrappedT2P.symbol();
  const decimals = await wrappedT2P.decimals();

  console.log("🏷️  Token Info:");
  console.log("  Name:", name);
  console.log("  Symbol:", symbol);
  console.log("  Decimals:", decimals);

  // Check roles
  const [deployer] = await hre.ethers.getSigners();
  const DEFAULT_ADMIN_ROLE = await wrappedT2P.DEFAULT_ADMIN_ROLE();
  const MINTER_ROLE = await wrappedT2P.MINTER_ROLE();
  const BURNER_ROLE = await wrappedT2P.BURNER_ROLE();

  console.log("👤 Role Assignments:");
  console.log("  Admin Role:", await wrappedT2P.hasRole(DEFAULT_ADMIN_ROLE, deployer.address));
  console.log("  Minter Role:", await wrappedT2P.hasRole(MINTER_ROLE, deployer.address));
  console.log("  Burner Role:", await wrappedT2P.hasRole(BURNER_ROLE, deployer.address));

  // Save deployment info
  const deploymentInfo = {
    network: "cronos",
    contractName: "WrappedT2P",
    contractAddress: wrappedT2P.address,
    tokenName: name,
    tokenSymbol: symbol,
    decimals: decimals,
    deploymentBlock: wrappedT2P.deployTransaction.blockNumber,
    deploymentHash: wrappedT2P.deployTransaction.hash,
    timestamp: new Date().toISOString()
  };

  console.log("\n📝 Deployment Summary:");
  console.log(JSON.stringify(deploymentInfo, null, 2));
  
  console.log("\n⚠️  Next Steps:");
  console.log("1. Verify the contract on Cronoscan");
  console.log("2. Grant MINTER_ROLE to bridge listener service");
  console.log("3. Update frontend environment variables");
  console.log("4. Configure bridge listener for this contract");
  console.log("5. Test minting/burning operations");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });
