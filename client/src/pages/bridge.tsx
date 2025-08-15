import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { WalletConnector } from "@/components/ui/wallet-connector";
import { NetworkSelector } from "@/components/ui/network-selector";
import { BridgeForm } from "@/components/ui/bridge-form";
import { AirdropSection } from "@/components/ui/airdrop-section";
import { TradingAnalytics } from "@/components/ui/trading-analytics";
import { BusFront, Shield, Zap, DollarSign, Leaf, Crown, Coins, Clock } from "lucide-react";

export default function BridgePage() {
  const [walletConnected, setWalletConnected] = useState(false);
  const [currentAccount, setCurrentAccount] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation Header */}
      <nav className="fixed top-0 left-0 right-0 z-50 glassmorphism">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <BusFront className="text-primary-foreground" size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">T2PRAWANTA</h1>
                <p className="text-xs text-muted-foreground">Cross-Chain BusFront</p>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-6 bg-[#2c6e644f] text-[#8a1919]">
              <a href="#bridge" className="text-muted-foreground hover:text-foreground transition-colors">BusFront</a>
              <a href="#airdrop" className="text-muted-foreground hover:text-foreground transition-colors">Airdrop</a>
              <a href="#analytics" className="text-muted-foreground hover:text-foreground transition-colors">Analytics</a>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <span className="w-2 h-2 bg-green-500 rounded-full pulse-dot"></span>
                <span>All Networks Online</span>
              </div>
            </div>

            <WalletConnector 
              onConnect={(account) => {
                setWalletConnected(true);
                setCurrentAccount(account);
              }}
              onDisconnect={() => {
                setWalletConnected(false);
                setCurrentAccount(null);
              }}
            />
          </div>
        </div>
      </nav>
      {/* Hero Section */}
      <section className="pt-24 pb-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-bold mb-6 text-gradient">
            Seamless Cross-Chain BusFront
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            BusFront T2PRAWANTA tokens across MintMe, Cronos, and BNB Chain with enterprise-grade security and lightning-fast transactions.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            <Badge variant="secondary" className="flex items-center space-x-2 px-4 py-2">
              <Shield className="text-green-500" size={16} />
              <span>Audited Smart Contracts</span>
            </Badge>
            <Badge variant="secondary" className="flex items-center space-x-2 px-4 py-2">
              <Zap className="text-yellow-500" size={16} />
              <span>Sub-minute Transfers</span>
            </Badge>
            <Badge variant="secondary" className="flex items-center space-x-2 px-4 py-2">
              <DollarSign className="text-blue-500" size={16} />
              <span>Low Fees</span>
            </Badge>
          </div>
        </div>
      </section>
      {/* BusFront Interface */}
      <section id="bridge" className="py-12 px-4 text-[14px] font-thin">
        <div className="max-w-2xl mx-auto">
          <Card className="rounded-lg border text-card-foreground shadow-sm glassmorphism p-8 font-extrabold bg-[#9778b00d]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold">BusFront Tokens</h3>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Clock size={16} />
                <span>~30 seconds</span>
              </div>
            </div>

            <BridgeForm 
              walletConnected={walletConnected} 
              currentAccount={currentAccount} 
            />
          </Card>
        </div>
      </section>
      {/* Airdrop Section */}
      <section id="airdrop" className="py-16 px-4 from-purple-900/20 to-blue-900/20 bg-[#ffffff00]">
        <AirdropSection 
          walletConnected={walletConnected} 
          currentAccount={currentAccount} 
        />
      </section>
      {/* Trading Analytics */}
      <section id="analytics" className="py-16 px-4">
        <TradingAnalytics />
      </section>
      {/* Security Footer */}
      <footer className="bg-card py-12 px-4 mt-16">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            {/* Brand */}
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                  <BusFront className="text-primary-foreground" size={20} />
                </div>
                <h5 className="text-xl font-bold">T2PRAWANTA</h5>
              </div>
              <p className="text-muted-foreground text-sm">
                Official cross-chain bridge for T2PRAWANTA token ecosystem. Secure, fast, and reliable.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h6 className="font-semibold mb-4">Quick Links</h6>
              <div className="space-y-2 text-sm text-muted-foreground">
                <a href="#bridge" className="block hover:text-foreground transition-colors">BusFront</a>
                <a href="#airdrop" className="block hover:text-foreground transition-colors">Airdrop</a>
                <a href="#analytics" className="block hover:text-foreground transition-colors">Analytics</a>
                <a href="#" className="block hover:text-foreground transition-colors">Documentation</a>
              </div>
            </div>

            {/* Security */}
            <div>
              <h6 className="font-semibold mb-4">Security</h6>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center space-x-2">
                  <Shield className="text-green-500" size={16} />
                  <span>Smart Contract Audited</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Shield className="text-blue-500" size={16} />
                  <span>Multi-Sig Security</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Shield className="text-purple-500" size={16} />
                  <span>Open Source</span>
                </div>
              </div>
            </div>

            {/* Contract Info */}
            <div>
              <h6 className="font-semibold mb-4">Contract Address</h6>
              <div className="text-sm text-muted-foreground">
                <p className="mb-2">T2PRAWANTA Token:</p>
                <p className="bg-background p-2 rounded text-xs font-mono break-all">
                  0x318059eb1254ad209bcc0950451197333cef650c
                </p>
              </div>
            </div>
          </div>

          <Separator className="my-8" />
          
          <div className="text-center text-muted-foreground text-sm">
            <p>&copy; 2025 T2PRAWANTA BusFront. Built with ❤️ for the community.</p>
            <p className="mt-2">⚠️ Always verify contract addresses and use official links only.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
