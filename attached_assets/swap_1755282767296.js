body {
  font-family: 'Poppins', sans-serif;
  background: #0f0f1a;
  color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

.swap-container {
  text-align: center;
}

async function swapTokens() {
  const fromToken = document.getElementById("fromToken").value;
  const toToken = document.getElementById("toToken").value;
  const amount = document.getElementById("fromAmount").value;
  const status = document.getElementById("status");

  status.innerText = "⏳ Processing swap...";

  // Connect wallet
  const provider = new ethers.providers.Web3Provider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  const signer = provider.getSigner();

  // Example: Swap via smart contract
  const swapContract = new ethers.Contract("0xYourSwapContract", [
    "function swap(string fromToken, string toToken, uint amount) external"
  ], signer);

  try {
    const tx = await swapContract.swap(fromToken, toToken, ethers.utils.parseUnits(amount, 18));
    await tx.wait();
    status.innerText = `✅ Swapped ${amount} ${fromToken} to ${toToken}`;
  } catch (err) {
    status.innerText = "❌ Error: " + err.message;
  }
}