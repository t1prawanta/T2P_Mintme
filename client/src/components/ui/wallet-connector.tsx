import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { connectWallet, disconnectWallet, getAccount } from "@/lib/web3";

interface WalletConnectorProps {
  onConnect?: (account: string) => void;
  onDisconnect?: () => void;
}

export function WalletConnector({ onConnect, onDisconnect }: WalletConnectorProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [account, setAccount] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      const currentAccount = await getAccount();
      if (currentAccount) {
        setAccount(currentAccount);
        onConnect?.(currentAccount);
      }
    } catch (error) {
      console.error("Failed to check wallet connection:", error);
    }
  };

  const handleConnect = async () => {
    if (account) {
      // Disconnect
      try {
        await disconnectWallet();
        setAccount(null);
        onDisconnect?.();
        toast({
          title: "Wallet Disconnected",
          description: "Your wallet has been disconnected successfully.",
        });
      } catch (error) {
        toast({
          title: "Disconnection Failed",
          description: "Failed to disconnect wallet. Please try again.",
          variant: "destructive",
        });
      }
      return;
    }

    // Connect
    setIsConnecting(true);
    try {
      const connectedAccount = await connectWallet();
      setAccount(connectedAccount);
      onConnect?.(connectedAccount);
      toast({
        title: "Wallet Connected",
        description: `Connected to ${connectedAccount.slice(0, 6)}...${connectedAccount.slice(-4)}`,
      });
    } catch (error: any) {
      toast({
        title: "Connection Failed",
        description: error.message || "Failed to connect wallet. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const formatAccount = (account: string) => {
    return `${account.slice(0, 6)}...${account.slice(-4)}`;
  };

  return (
    <Button
      onClick={handleConnect}
      disabled={isConnecting}
      className={`px-6 py-2 font-medium transition-all duration-200 transform hover:scale-105 ${
        account ? "bg-green-600 hover:bg-green-700" : "bg-primary hover:bg-primary/90"
      }`}
    >
      {isConnecting
        ? "Connecting..."
        : account
        ? formatAccount(account)
        : "Connect Wallet"
      }
    </Button>
  );
}
