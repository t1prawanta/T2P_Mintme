import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";
import { bridgeListener } from "./services/bridge-listener";
import { priceFeed } from "./services/price-feed";

export async function registerRoutes(app: Express): Promise<Server> {
  // Bridge transaction routes
  app.post("/api/bridge-transactions", async (req, res) => {
    try {
      const data = z.object({
        txHash: z.string(),
        fromNetwork: z.string(),
        toNetwork: z.string(),
        fromAddress: z.string(),
        toAddress: z.string(),
        amount: z.string(),
        status: z.string().default("pending"),
      }).parse(req.body);

      const transaction = await storage.createBridgeTransaction(data);
      res.json(transaction);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/bridge-transactions/recent", async (req, res) => {
    try {
      const transactions = await storage.getRecentBridgeTransactions(10);
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/bridge-transactions/:id", async (req, res) => {
    try {
      const transaction = await storage.getBridgeTransaction(req.params.id);
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      res.json(transaction);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Airdrop routes
  app.get("/api/airdrop/:address", async (req, res) => {
    try {
      const address = req.params.address;
      const claim = await storage.getAirdropClaim(address);
      
      res.json({
        eligible: true, // In production, check eligibility criteria
        claimed: claim?.claimed || false,
        amount: claim?.amount || "500",
        txHash: claim?.txHash,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/airdrop/claim", async (req, res) => {
    try {
      const data = z.object({
        walletAddress: z.string(),
        amount: z.string(),
      }).parse(req.body);

      // Check if already claimed
      const existingClaim = await storage.getAirdropClaim(data.walletAddress);
      if (existingClaim?.claimed) {
        return res.status(400).json({ message: "Airdrop already claimed" });
      }

      // Create or update claim
      const claim = await storage.createOrUpdateAirdropClaim({
        ...data,
        claimed: true,
        txHash: `0x${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`,
      });

      res.json(claim);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/airdrop/stats", async (req, res) => {
    try {
      const stats = await storage.getAirdropStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Market data routes
  app.get("/api/market-data", async (req, res) => {
    try {
      const marketData = await priceFeed.getMarketData();
      res.json(marketData);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Network stats routes
  app.get("/api/network-stats", async (req, res) => {
    try {
      const stats = await storage.getAllNetworkStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Balance route (mock for demo)
  app.get("/api/balance/:address/:network", async (req, res) => {
    try {
      const { address, network } = req.params;
      
      // Mock balances for demo
      const mockBalances = {
        mintme: "1500.0",
        cronos: "750.0",
        bsc: "2200.0",
      };

      const balance = mockBalances[network as keyof typeof mockBalances] || "0.0";
      res.json(balance);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Start bridge listener service
  bridgeListener.start();

  const httpServer = createServer(app);
  return httpServer;
}
