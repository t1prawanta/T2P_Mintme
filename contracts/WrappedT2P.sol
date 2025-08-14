// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

/**
 * @title WrappedT2P
 * @dev Wrapped T2PRAWANTA token for destination chains (Cronos, BSC)
 * @custom:security-contact security@t2prawanta.com
 */
contract WrappedT2P is ERC20, ERC20Burnable, AccessControl, Pausable {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    bytes32 public constant BURNER_ROLE = keccak256("BURNER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    mapping(bytes32 => bool) public processedMints;
    mapping(bytes32 => bool) public processedBurns;
    
    uint256 public totalMinted;
    uint256 public totalBurned;

    event TokensMinted(
        address indexed to,
        uint256 amount,
        bytes32 indexed transactionId,
        string sourceChain
    );

    event TokensBurned(
        address indexed from,
        uint256 amount,
        bytes32 indexed transactionId,
        string targetChain,
        string targetAddress
    );

    constructor() ERC20("Wrapped T2PRAWANTA", "wT2P") {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);
        _grantRole(BURNER_ROLE, msg.sender);
        _grantRole(PAUSER_ROLE, msg.sender);
    }

    /**
     * @dev Mint tokens (called by bridge when tokens are locked on source chain)
     * @param to Address to mint tokens to
     * @param amount Amount to mint
     * @param transactionId Unique transaction ID from source chain
     * @param sourceChain Source blockchain name
     */
    function mintTokens(
        address to,
        uint256 amount,
        bytes32 transactionId,
        string calldata sourceChain
    ) external onlyRole(MINTER_ROLE) whenNotPaused {
        require(to != address(0), "Invalid recipient address");
        require(amount > 0, "Amount must be greater than 0");
        require(!processedMints[transactionId], "Transaction already processed");

        processedMints[transactionId] = true;
        totalMinted += amount;

        _mint(to, amount);

        emit TokensMinted(to, amount, transactionId, sourceChain);
    }

    /**
     * @dev Burn tokens for cross-chain transfer back to source
     * @param amount Amount to burn
     * @param targetChain Target blockchain name
     * @param targetAddress Target address on destination chain
     */
    function burnForBridge(
        uint256 amount,
        string calldata targetChain,
        string calldata targetAddress
    ) external whenNotPaused {
        require(amount > 0, "Amount must be greater than 0");
        require(bytes(targetAddress).length > 0, "Invalid target address");
        require(balanceOf(msg.sender) >= amount, "Insufficient balance");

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

        require(!processedBurns[transactionId], "Transaction already processed");
        
        processedBurns[transactionId] = true;
        totalBurned += amount;

        _burn(msg.sender, amount);

        emit TokensBurned(msg.sender, amount, transactionId, targetChain, targetAddress);
    }

    /**
     * @dev Admin burn tokens (for emergency situations)
     * @param from Address to burn tokens from
     * @param amount Amount to burn
     * @param transactionId Transaction ID for tracking
     */
    function adminBurn(
        address from,
        uint256 amount,
        bytes32 transactionId
    ) external onlyRole(BURNER_ROLE) {
        require(from != address(0), "Invalid address");
        require(amount > 0, "Amount must be greater than 0");
        require(!processedBurns[transactionId], "Transaction already processed");
        require(balanceOf(from) >= amount, "Insufficient balance");

        processedBurns[transactionId] = true;
        totalBurned += amount;

        _burn(from, amount);
    }

    /**
     * @dev Pause contract
     */
    function pause() public onlyRole(PAUSER_ROLE) {
        _pause();
    }

    /**
     * @dev Unpause contract
     */
    function unpause() public onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    /**
     * @dev Get contract statistics
     */
    function getStats() external view returns (
        uint256 currentTotalSupply,
        uint256 totalMintedAmount,
        uint256 totalBurnedAmount,
        bool isPaused
    ) {
        return (
            totalSupply(),
            totalMinted,
            totalBurned,
            paused()
        );
    }

    /**
     * @dev Check if transaction has been processed
     */
    function isTransactionProcessed(bytes32 transactionId, bool isMint) external view returns (bool) {
        return isMint ? processedMints[transactionId] : processedBurns[transactionId];
    }

    /**
     * @dev Override _beforeTokenTransfer to respect pause state
     */
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 amount
    ) internal virtual override {
        super._beforeTokenTransfer(from, to, amount);

        require(!paused(), "ERC20Pausable: token transfer while paused");
    }

    /**
     * @dev Override supportsInterface for AccessControl
     */
    function supportsInterface(bytes4 interfaceId) public view virtual override returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
