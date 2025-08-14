import { 
  type User, 
  type InsertUser,
  type BridgeTransaction,
  type InsertBridgeTransaction,
  type AirdropClaim,
  type InsertAirdropClaim,
  type NetworkStats
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByWallet(walletAddress: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getBridgeTransaction(id: string): Promise<BridgeTransaction | undefined>;
  createBridgeTransaction(transaction: InsertBridgeTransaction): Promise<BridgeTransaction>;
  updateBridgeTransactionStatus(id: string, status: string, completedAt?: Date): Promise<void>;
  getRecentBridgeTransactions(limit: number): Promise<BridgeTransaction[]>;
  
  getAirdropClaim(walletAddress: string): Promise<AirdropClaim | undefined>;
  createOrUpdateAirdropClaim(claim: InsertAirdropClaim & { claimed?: boolean; txHash?: string }): Promise<AirdropClaim>;
  getAirdropStats(): Promise<{ totalAllocation: number; claimedAmount: number; remainingAmount: number }>;
  
  getNetworkStats(network: string): Promise<NetworkStats | undefined>;
  updateNetworkStats(network: string, volume: string, transactionCount: number): Promise<void>;
  getAllNetworkStats(): Promise<NetworkStats[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private bridgeTransactions: Map<string, BridgeTransaction>;
  private airdropClaims: Map<string, AirdropClaim>;
  private networkStats: Map<string, NetworkStats>;

  constructor() {
    this.users = new Map();
    this.bridgeTransactions = new Map();
    this.airdropClaims = new Map();
    this.networkStats = new Map();
    
    // Initialize with some mock data
    this.initializeMockData();
  }

  private initializeMockData() {
    // Add mock network stats
    const networks = ["mintme", "cronos", "bsc"];
    networks.forEach(network => {
      const stats: NetworkStats = {
        id: randomUUID(),
        network,
        totalVolume: "50000.0",
        dailyVolume: "12456.0",
        transactionCount: 150,
        updatedAt: new Date(),
      };
      this.networkStats.set(network, stats);
    });

    // Add some mock recent transactions
    const mockTransactions: BridgeTransaction[] = [
      {
        id: randomUUID(),
        txHash: `0x${Math.random().toString(16).slice(2)}`,
        fromNetwork: "mintme",
        toNetwork: "cronos",
        fromAddress: "0x1234567890123456789012345678901234567890",
        toAddress: "0x1234567890123456789012345678901234567890",
        amount: "1500.0",
        status: "completed",
        createdAt: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
        completedAt: new Date(Date.now() - 1 * 60 * 1000), // 1 minute ago
      },
      {
        id: randomUUID(),
        txHash: `0x${Math.random().toString(16).slice(2)}`,
        fromNetwork: "cronos",
        toNetwork: "bsc",
        fromAddress: "0x8765432109876543210987654321098765432109",
        toAddress: "0x8765432109876543210987654321098765432109",
        amount: "750.0",
        status: "pending",
        createdAt: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
        completedAt: null,
      },
      {
        id: randomUUID(),
        txHash: `0x${Math.random().toString(16).slice(2)}`,
        fromNetwork: "bsc",
        toNetwork: "mintme",
        fromAddress: "0x9999111122223333444455556666777788889999",
        toAddress: "0x9999111122223333444455556666777788889999",
        amount: "2200.0",
        status: "completed",
        createdAt: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
        completedAt: new Date(Date.now() - 14 * 60 * 1000), // 14 minutes ago
      },
    ];

    mockTransactions.forEach(tx => {
      this.bridgeTransactions.set(tx.id, tx);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByWallet(walletAddress: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.walletAddress.toLowerCase() === walletAddress.toLowerCase()
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getBridgeTransaction(id: string): Promise<BridgeTransaction | undefined> {
    return this.bridgeTransactions.get(id);
  }

  async createBridgeTransaction(insertTransaction: InsertBridgeTransaction): Promise<BridgeTransaction> {
    const id = randomUUID();
    const transaction: BridgeTransaction = {
      ...insertTransaction,
      id,
      createdAt: new Date(),
      completedAt: null,
    };
    this.bridgeTransactions.set(id, transaction);
    return transaction;
  }

  async updateBridgeTransactionStatus(id: string, status: string, completedAt?: Date): Promise<void> {
    const transaction = this.bridgeTransactions.get(id);
    if (transaction) {
      transaction.status = status;
      if (completedAt) {
        transaction.completedAt = completedAt;
      }
      this.bridgeTransactions.set(id, transaction);
    }
  }

  async getRecentBridgeTransactions(limit: number): Promise<BridgeTransaction[]> {
    const transactions = Array.from(this.bridgeTransactions.values())
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      .slice(0, limit);
    return transactions;
  }

  async getAirdropClaim(walletAddress: string): Promise<AirdropClaim | undefined> {
    return this.airdropClaims.get(walletAddress.toLowerCase());
  }

  async createOrUpdateAirdropClaim(data: InsertAirdropClaim & { claimed?: boolean; txHash?: string }): Promise<AirdropClaim> {
    const existing = this.airdropClaims.get(data.walletAddress.toLowerCase());
    
    if (existing) {
      const updated: AirdropClaim = {
        ...existing,
        claimed: data.claimed !== undefined ? data.claimed : existing.claimed,
        txHash: data.txHash || existing.txHash,
        claimedAt: data.claimed && !existing.claimed ? new Date() : existing.claimedAt,
      };
      this.airdropClaims.set(data.walletAddress.toLowerCase(), updated);
      return updated;
    }

    const id = randomUUID();
    const claim: AirdropClaim = {
      id,
      walletAddress: data.walletAddress,
      amount: data.amount,
      claimed: data.claimed || false,
      txHash: data.txHash || null,
      claimedAt: data.claimed ? new Date() : null,
      createdAt: new Date(),
    };
    
    this.airdropClaims.set(data.walletAddress.toLowerCase(), claim);
    return claim;
  }

  async getAirdropStats(): Promise<{ totalAllocation: number; claimedAmount: number; remainingAmount: number }> {
    const totalAllocation = 1000000;
    const claims = Array.from(this.airdropClaims.values());
    const claimedAmount = claims
      .filter(claim => claim.claimed)
      .reduce((sum, claim) => sum + Number(claim.amount), 750234); // Start with existing claimed amount
    
    return {
      totalAllocation,
      claimedAmount,
      remainingAmount: totalAllocation - claimedAmount,
    };
  }

  async getNetworkStats(network: string): Promise<NetworkStats | undefined> {
    return this.networkStats.get(network);
  }

  async updateNetworkStats(network: string, volume: string, transactionCount: number): Promise<void> {
    const existing = this.networkStats.get(network);
    if (existing) {
      existing.dailyVolume = volume;
      existing.totalVolume = (Number(existing.totalVolume) + Number(volume)).toString();
      existing.transactionCount += transactionCount;
      existing.updatedAt = new Date();
      this.networkStats.set(network, existing);
    } else {
      const stats: NetworkStats = {
        id: randomUUID(),
        network,
        totalVolume: volume,
        dailyVolume: volume,
        transactionCount,
        updatedAt: new Date(),
      };
      this.networkStats.set(network, stats);
    }
  }

  async getAllNetworkStats(): Promise<NetworkStats[]> {
    return Array.from(this.networkStats.values());
  }
}

export const storage = new MemStorage();
