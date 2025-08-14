// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

/**
 * @title T2PBridgeLock
 * @dev Lock contract for T2PRAWANTA cross-chain bridge (source chain)
 * @custom:security-contact security@t2prawanta.com
 */
contract T2PBridgeLock is Ownable, ReentrancyGuard, Pausable {
    IERC20 public immutable t2pToken;
    
    mapping(bytes32 => bool) public processedTransactions;
    mapping(address => uint256) public userLocked;
    
    uint256 public totalLocked;
    uint256 public bridgeFee = 100; // 1% in basis points (100/10000)
    uint256 public constant MAX_FEE = 500; // 5% maximum fee
    
    event TokensLocked(
        address indexed user,
        uint256 amount,
        uint256 fee,
        string targetChain,
        string targetAddress,
        bytes32 indexed transactionId
    );
    
    event TokensUnlocked(
        address indexed user,
        uint256 amount,
        bytes32 indexed transactionId
    );
    
    event FeeUpdated(uint256 oldFee, uint256 newFee);
    event EmergencyWithdrawal(address indexed token, uint256 amount);

    modifier validAddress(string memory targetAddress) {
        require(bytes(targetAddress).length > 0, "Invalid target address");
        _;
    }

    modifier validAmount(uint256 amount) {
        require(amount > 0, "Amount must be greater than 0");
        _;
    }

    constructor(address _t2pToken) {
        require(_t2pToken != address(0), "Invalid token address");
        t2pToken = IERC20(_t2pToken);
    }

    /**
     * @dev Lock tokens for cross-chain transfer
     * @param amount Amount of tokens to lock
     * @param targetChain Target blockchain (e.g., "cronos", "bsc")
     * @param targetAddress Target address on destination chain
     */
    function lockTokens(
        uint256 amount,
        string calldata targetChain,
        string calldata targetAddress
    ) 
        external 
        nonReentrant 
        whenNotPaused 
        validAmount(amount)
        validAddress(targetAddress)
    {
        require(t2pToken.balanceOf(msg.sender) >= amount, "Insufficient balance");
        require(t2pToken.allowance(msg.sender, address(this)) >= amount, "Insufficient allowance");

        // Calculate fee
        uint256 fee = (amount * bridgeFee) / 10000;
        uint256 netAmount = amount - fee;

        // Transfer tokens to contract
        require(t2pToken.transferFrom(msg.sender, address(this), amount), "Token transfer failed");

        // Update state
        userLocked[msg.sender] += netAmount;
        totalLocked += netAmount;

        // Generate unique transaction ID
        bytes32 transactionId = keccak256(
            abi.encodePacked(
                msg.sender,
                amount,
                targetChain,
                targetAddress,
                block.timestamp,
                block.number
            )
        );

        emit TokensLocked(msg.sender, netAmount, fee, targetChain, targetAddress, transactionId);
    }

    /**
     * @dev Unlock tokens (called by owner for failed cross-chain transactions)
     * @param user User address to unlock tokens for
     * @param amount Amount to unlock
     * @param transactionId Original transaction ID
     */
    function unlockTokens(
        address user,
        uint256 amount,
        bytes32 transactionId
    ) 
        external 
        onlyOwner 
        nonReentrant 
        validAmount(amount)
    {
        require(!processedTransactions[transactionId], "Transaction already processed");
        require(userLocked[user] >= amount, "Insufficient locked balance");
        require(t2pToken.balanceOf(address(this)) >= amount, "Insufficient contract balance");

        // Update state
        userLocked[user] -= amount;
        totalLocked -= amount;
        processedTransactions[transactionId] = true;

        // Transfer tokens back to user
        require(t2pToken.transfer(user, amount), "Token transfer failed");

        emit TokensUnlocked(user, amount, transactionId);
    }

    /**
     * @dev Update bridge fee (only owner)
     * @param newFee New fee in basis points
     */
    function updateBridgeFee(uint256 newFee) external onlyOwner {
        require(newFee <= MAX_FEE, "Fee exceeds maximum");
        
        uint256 oldFee = bridgeFee;
        bridgeFee = newFee;
        
        emit FeeUpdated(oldFee, newFee);
    }

    /**
     * @dev Withdraw accumulated fees (only owner)
     * @param to Address to send fees to
     */
    function withdrawFees(address to) external onlyOwner {
        require(to != address(0), "Invalid address");
        
        uint256 contractBalance = t2pToken.balanceOf(address(this));
        uint256 availableFees = contractBalance > totalLocked ? contractBalance - totalLocked : 0;
        
        require(availableFees > 0, "No fees to withdraw");
        require(t2pToken.transfer(to, availableFees), "Fee transfer failed");
    }

    /**
     * @dev Emergency withdrawal (only owner, when paused)
     * @param token Token address to withdraw
     * @param amount Amount to withdraw
     * @param to Address to send tokens to
     */
    function emergencyWithdraw(
        address token,
        uint256 amount,
        address to
    ) external onlyOwner whenPaused {
        require(to != address(0), "Invalid address");
        require(IERC20(token).transfer(to, amount), "Emergency withdrawal failed");
        
        emit EmergencyWithdrawal(token, amount);
    }

    /**
     * @dev Pause contract (only owner)
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause contract (only owner)
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @dev Get contract info
     */
    function getContractInfo() external view returns (
        address tokenAddress,
        uint256 totalLockedAmount,
        uint256 currentFee,
        bool isPaused
    ) {
        return (
            address(t2pToken),
            totalLocked,
            bridgeFee,
            paused()
        );
    }

    /**
     * @dev Get user lock info
     */
    function getUserLockInfo(address user) external view returns (
        uint256 lockedAmount,
        uint256 tokenBalance,
        uint256 tokenAllowance
    ) {
        return (
            userLocked[user],
            t2pToken.balanceOf(user),
            t2pToken.allowance(user, address(this))
        );
    }
}
