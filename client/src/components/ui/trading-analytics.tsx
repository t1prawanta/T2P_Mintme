import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Leaf, Crown, Coins, ArrowRight } from "lucide-react";

interface Transaction {
  id: string;
  amount: string;
  fromAddress: string;
  fromNetwork: string;
  toNetwork: string;
  status: "completed" | "pending" | "failed";
  createdAt: string;
}

export function TradingAnalytics() {
  // Get market data
  const { data: marketData } = useQuery({
    queryKey: ["/api/market-data"],
  });

  // Get recent bridge transactions
  const { data: recentTransactions } = useQuery({
    queryKey: ["/api/bridge-transactions/recent"],
  });

  const getNetworkIcon = (network: string) => {
    switch (network) {
      case "mintme":
        return <Leaf size={12} className="text-white" />;
      case "cronos":
        return <Crown size={12} className="text-white" />;
      case "bsc":
        return <Coins size={12} className="text-white" />;
      default:
        return <Coins size={12} className="text-white" />;
    }
  };

  const getNetworkColor = (network: string) => {
    switch (network) {
      case "mintme":
        return "bg-green-500";
      case "cronos":
        return "bg-blue-500";
      case "bsc":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-400";
      case "pending":
        return "text-yellow-400";
      case "failed":
        return "text-red-400";
      default:
        return "text-muted-foreground";
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hr ago`;
    return `${Math.floor(diffInMinutes / 1440)} day ago`;
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h3 className="text-3xl font-bold text-center mb-12">Live Market Data</h3>
      
      <div className="grid md:grid-cols-3 gap-6 mb-12">
        {/* Price Card */}
        <Card className="glassmorphism p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold">T2P/MINTME</h4>
            <Badge variant="secondary" className="text-green-400">
              +{marketData?.priceChange24h || "5.24"}%
            </Badge>
          </div>
          <p className="text-2xl font-bold">{marketData?.currentPrice || "0.00824"}</p>
          <p className="text-sm text-muted-foreground">≈ ${marketData?.usdPrice || "0.0156"}</p>
        </Card>

        {/* Volume Card */}
        <Card className="glassmorphism p-6">
          <h4 className="text-lg font-semibold mb-4">24h Volume</h4>
          <p className="text-2xl font-bold text-blue-400">
            {marketData?.volume24h?.toLocaleString() || "47,823"}
          </p>
          <p className="text-sm text-muted-foreground">T2P tokens</p>
        </Card>

        {/* Bridge Stats */}
        <Card className="glassmorphism p-6">
          <h4 className="text-lg font-semibold mb-4">Bridge Activity</h4>
          <p className="text-2xl font-bold text-purple-400">
            {marketData?.bridgeVolume?.toLocaleString() || "12,456"}
          </p>
          <p className="text-sm text-muted-foreground">Tokens bridged today</p>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card className="glassmorphism p-6">
        <h4 className="text-xl font-semibold mb-6">Recent Bridge Transactions</h4>
        <div className="space-y-4">
          {recentTransactions && recentTransactions.length > 0 ? (
            recentTransactions.map((tx: Transaction) => (
              <div key={tx.id} className="flex items-center justify-between py-3 border-b border-border last:border-b-0">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${getNetworkColor(tx.fromNetwork)}`}>
                      {getNetworkIcon(tx.fromNetwork)}
                    </div>
                    <ArrowRight className="text-muted-foreground" size={16} />
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${getNetworkColor(tx.toNetwork)}`}>
                      {getNetworkIcon(tx.toNetwork)}
                    </div>
                  </div>
                  <div>
                    <p className="font-medium">{tx.amount} T2P</p>
                    <p className="text-sm text-muted-foreground">
                      {tx.fromAddress.slice(0, 6)}...{tx.fromAddress.slice(-4)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm capitalize ${getStatusColor(tx.status)}`}>
                    {tx.status}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatTimeAgo(tx.createdAt)}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-muted-foreground py-8">
              <p>No recent transactions found</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
