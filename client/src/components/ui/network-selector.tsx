import { useState } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Leaf, Crown, Coins } from "lucide-react";

export interface Network {
  id: string;
  name: string;
  displayName: string;
  icon: React.ReactNode;
  color: string;
}

const networks: Network[] = [
  {
    id: "mintme",
    name: "MintMe",
    displayName: "Origin",
    icon: <Leaf size={16} className="text-white" />,
    color: "bg-green-500",
  },
  {
    id: "cronos", 
    name: "Cronos",
    displayName: "CRO Chain",
    icon: <Crown size={16} className="text-white" />,
    color: "bg-blue-500",
  },
  {
    id: "bsc",
    name: "BNB Chain",
    displayName: "BSC",
    icon: <Coins size={16} className="text-white" />,
    color: "bg-yellow-500",
  },
];

interface NetworkSelectorProps {
  selected: string;
  onSelect: (networkId: string) => void;
  excludeNetwork?: string;
  label: string;
}

export function NetworkSelector({ selected, onSelect, excludeNetwork, label }: NetworkSelectorProps) {
  const availableNetworks = networks.filter(network => network.id !== excludeNetwork);

  return (
    <div>
      <label className="block text-sm font-medium text-muted-foreground mb-3">{label}</label>
      <div className="grid grid-cols-3 gap-3">
        {availableNetworks.map((network) => (
          <Card
            key={network.id}
            className={cn(
              "network-card glassmorphism p-4 cursor-pointer transition-all duration-200 border-2",
              selected === network.id
                ? "border-primary"
                : "border-transparent hover:border-muted-foreground"
            )}
            onClick={() => onSelect(network.id)}
          >
            <div className="text-center">
              <div className={cn("w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center", network.color)}>
                {network.icon}
              </div>
              <p className="text-sm font-medium">{network.name}</p>
              <p className="text-xs text-muted-foreground font-extrabold bg-[#3f15a84d]">{network.displayName}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export { networks };
