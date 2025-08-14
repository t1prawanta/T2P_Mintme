// Smart contract addresses and ABIs
export const CONTRACTS = {
  mintme: {
    bridge: process.env.VITE_MINTME_BRIDGE_ADDRESS || "0x0000000000000000000000000000000000000000",
    token: "0x318059eb1254ad209bcc0950451197333cef650c",
  },
  cronos: {
    bridge: process.env.VITE_CRONOS_BRIDGE_ADDRESS || "0x0000000000000000000000000000000000000000",
    wrappedToken: process.env.VITE_CRONOS_WRAPPED_TOKEN_ADDRESS || "0x0000000000000000000000000000000000000000",
  },
  bsc: {
    bridge: process.env.VITE_BSC_BRIDGE_ADDRESS || "0x0000000000000000000000000000000000000000",
    wrappedToken: process.env.VITE_BSC_WRAPPED_TOKEN_ADDRESS || "0x0000000000000000000000000000000000000000",
  },
};

// Bridge Contract ABI
export const BRIDGE_ABI = [
  "function lock(uint256 amount, string calldata targetAddress) external",
  "function mint(address to, uint256 amount) external",
  "function burn(address from, uint256 amount) external",
  "event Locked(address indexed user, uint256 amount, string targetAddress)",
  "event Minted(address indexed user, uint256 amount)",
  "event Burned(address indexed user, uint256 amount)",
];

// ERC20 Token ABI
export const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function totalSupply() view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function name() view returns (string)",
];

// Airdrop Contract ABI
export const AIRDROP_ABI = [
  "function claim() external",
  "function isEligible(address user) view returns (bool)",
  "function hasClaimed(address user) view returns (bool)",
  "function claimAmount() view returns (uint256)",
  "event Claimed(address indexed user, uint256 amount)",
];
