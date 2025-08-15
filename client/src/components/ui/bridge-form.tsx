import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { NetworkSelector } from "@/components/ui/network-selector";
import { useToast } from "@/hooks/use-toast";
import { ArrowDown } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { executeBridge, getTokenBalance } from "@/lib/web3";

const bridgeFormSchema = z.object({
  amount: z.string().min(1, "Amount is required").refine(
    (val) => !isNaN(Number(val)) && Number(val) > 0,
    "Amount must be a positive number"
  ),
});

type BridgeFormData = z.infer<typeof bridgeFormSchema>;

interface BridgeFormProps {
  walletConnected: boolean;
  currentAccount: string | null;
}

export function BridgeForm({ walletConnected, currentAccount }: BridgeFormProps) {
  const [fromNetwork, setFromNetwork] = useState("mintme");
  const [toNetwork, setToNetwork] = useState("cronos");
  const { toast } = useToast();

  const form = useForm<BridgeFormData>({
    resolver: zodResolver(bridgeFormSchema),
    defaultValues: {
      amount: "",
    },
  });

  // Get user token balance
  const { data: balance } = useQuery({
    queryKey: ["/api/balance", currentAccount, fromNetwork],
    enabled: !!currentAccount && !!fromNetwork,
    queryFn: async () => {
      if (!currentAccount) return "0";
      return await getTokenBalance(currentAccount, fromNetwork);
    },
  });

  // Bridge mutation
  const bridgeMutation = useMutation({
    mutationFn: async (data: BridgeFormData & { fromNetwork: string; toNetwork: string; fromAddress: string }) => {
      // Execute bridge transaction
      const txHash = await executeBridge(data.amount, data.fromNetwork, data.toNetwork, data.fromAddress);
      
      // Record transaction in backend
      const response = await apiRequest("POST", "/api/bridge-transactions", {
        txHash,
        fromNetwork: data.fromNetwork,
        toNetwork: data.toNetwork,
        fromAddress: data.fromAddress,
        toAddress: data.fromAddress, // Same address for simplicity
        amount: data.amount,
        status: "pending",
      });
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Bridge Transaction Initiated",
        description: `Transaction submitted with hash: ${data.txHash.slice(0, 10)}...`,
      });
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Bridge Transaction Failed",
        description: error.message || "Failed to execute bridge transaction",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: BridgeFormData) => {
    if (!walletConnected || !currentAccount) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet first",
        variant: "destructive",
      });
      return;
    }

    bridgeMutation.mutate({
      ...data,
      fromNetwork,
      toNetwork,
      fromAddress: currentAccount,
    });
  };

  const swapNetworks = () => {
    const temp = fromNetwork;
    setFromNetwork(toNetwork);
    setToNetwork(temp);
  };

  const setMaxAmount = () => {
    if (balance) {
      form.setValue("amount", balance);
    }
  };

  const amount = form.watch("amount");
  const bridgeFee = amount ? (Number(amount) * 0.001).toFixed(6) : "0";
  const receiveAmount = amount ? (Number(amount) - Number(bridgeFee)).toFixed(6) : "0";

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 bg-[#2c857c1f]">
        {/* From Network */}
        <NetworkSelector
          selected={fromNetwork}
          onSelect={setFromNetwork}
          excludeNetwork={toNetwork}
          label="From"
        />

        {/* Swap Button */}
        <div className="flex justify-center">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={swapNetworks}
            className="p-3 rounded-full"
          >
            <ArrowDown className="text-primary" size={20} />
          </Button>
        </div>

        {/* To Network */}
        <NetworkSelector
          selected={toNetwork}
          onSelect={setToNetwork}
          excludeNetwork={fromNetwork}
          label="To"
        />

        {/* Amount Input */}
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-3">Amount</label>
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <div className="relative">
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      placeholder="0.00"
                      step="any"
                      className="w-full bg-card border-border text-xl h-16 pr-20"
                    />
                  </FormControl>
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">T2P</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={setMaxAmount}
                      className="text-primary hover:text-primary/80 h-6 px-2"
                    >
                      MAX
                    </Button>
                  </div>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex justify-between text-sm text-muted-foreground mt-2">
            <span>Balance: {balance || "0.00"} T2P</span>
            <span>≈ ${amount ? (Number(amount) * 0.0156).toFixed(2) : "0.00"}</span>
          </div>
        </div>

        {/* Bridge Fee Information */}
        <Card className="bg-card p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Bridge Fee</span>
            <span>0.1% + Gas</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Estimated Gas</span>
            <span>~$2.50</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">You will receive</span>
            <span className="text-green-400 font-medium">{receiveAmount} T2P</span>
          </div>
        </Card>

        {/* Bridge Button */}
        <Button
          type="submit"
          disabled={!walletConnected || bridgeMutation.isPending}
          className="w-full py-4 text-lg font-semibold transition-all duration-200 transform hover:scale-[1.02]"
        >
          {bridgeMutation.isPending
            ? "Processing..."
            : !walletConnected
            ? "Connect Wallet to Bridge"
            : "Bridge Tokens"
          }
        </Button>
      </form>
    </Form>
  );
}
