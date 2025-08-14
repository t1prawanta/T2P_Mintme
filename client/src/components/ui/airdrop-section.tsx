import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Check } from "lucide-react";

interface AirdropSectionProps {
  walletConnected: boolean;
  currentAccount: string | null;
}

export function AirdropSection({ walletConnected, currentAccount }: AirdropSectionProps) {
  const { toast } = useToast();

  // Get airdrop eligibility and claim status
  const { data: airdropData } = useQuery({
    queryKey: ["/api/airdrop", currentAccount],
    enabled: !!currentAccount,
  });

  // Get airdrop stats
  const { data: airdropStats } = useQuery({
    queryKey: ["/api/airdrop/stats"],
  });

  // Claim airdrop mutation
  const claimMutation = useMutation({
    mutationFn: async () => {
      if (!currentAccount) throw new Error("Wallet not connected");
      
      const response = await apiRequest("POST", "/api/airdrop/claim", {
        walletAddress: currentAccount,
        amount: "500",
      });
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Airdrop Claimed Successfully!",
        description: `You have claimed 500 T2P tokens. Transaction: ${data.txHash?.slice(0, 10)}...`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/airdrop"] });
    },
    onError: (error: any) => {
      toast({
        title: "Airdrop Claim Failed",
        description: error.message || "Failed to claim airdrop. Please try again.",
        variant: "destructive",
      });
    },
  });

  const totalAllocation = airdropStats?.totalAllocation || 1000000;
  const claimedAmount = airdropStats?.claimedAmount || 750234;
  const remainingAmount = totalAllocation - claimedAmount;
  const claimedPercentage = (claimedAmount / totalAllocation) * 100;

  const isEligible = airdropData?.eligible || false;
  const hasClaimed = airdropData?.claimed || false;
  const claimAmount = airdropData?.amount || 500;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h3 className="text-3xl md:text-4xl font-bold mb-4">🎁 T2PRAWANTA Airdrop</h3>
        <p className="text-xl text-muted-foreground">Claim your free T2PRAWANTA tokens and join the community</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Airdrop Stats */}
        <Card className="glassmorphism p-8">
          <h4 className="text-2xl font-bold mb-6">Airdrop Status</h4>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Allocation</span>
              <span className="font-semibold">{totalAllocation.toLocaleString()} T2P</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Already Claimed</span>
              <span className="font-semibold text-green-400">{claimedAmount.toLocaleString()} T2P</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Remaining</span>
              <span className="font-semibold text-yellow-400">{remainingAmount.toLocaleString()} T2P</span>
            </div>
            <Progress value={claimedPercentage} className="mt-4" />
            <p className="text-sm text-muted-foreground text-center">{claimedPercentage.toFixed(1)}% claimed</p>
          </div>
        </Card>

        {/* Claim Interface */}
        <Card className="glassmorphism p-8">
          <h4 className="text-2xl font-bold mb-6">Claim Your Tokens</h4>
          <div className="space-y-6">
            {/* Eligibility Check */}
            {walletConnected && currentAccount ? (
              <div className="bg-card rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    isEligible ? "bg-green-500" : "bg-red-500"
                  }`}>
                    <Check className="text-white" size={16} />
                  </div>
                  <span className="font-medium">
                    {isEligible ? "Eligible for Airdrop" : "Not Eligible"}
                  </span>
                </div>
                {isEligible && (
                  <p className="text-sm text-muted-foreground ml-11">
                    Your wallet qualifies for{" "}
                    <span className="text-green-400 font-semibold">{claimAmount} T2P</span> tokens
                  </p>
                )}
              </div>
            ) : null}

            {/* Connected Wallet Info */}
            {walletConnected && currentAccount ? (
              <div className="bg-card rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary rounded-full"></div>
                  <div>
                    <p className="font-medium">
                      {currentAccount.slice(0, 6)}...{currentAccount.slice(-4)}
                    </p>
                    <p className="text-sm text-muted-foreground">Connected Wallet</p>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Claim Button */}
            <Button
              onClick={() => claimMutation.mutate()}
              disabled={!walletConnected || !isEligible || hasClaimed || claimMutation.isPending}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 py-4 text-lg font-semibold transition-all duration-200 transform hover:scale-[1.02]"
            >
              {!walletConnected
                ? "Connect Wallet to Claim"
                : hasClaimed
                ? "Already Claimed ✅"
                : !isEligible
                ? "Not Eligible"
                : claimMutation.isPending
                ? "Claiming..."
                : `Claim ${claimAmount} T2P Tokens`
              }
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              By claiming, you agree to our terms and conditions. Gas fees apply.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
