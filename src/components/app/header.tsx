import { GitMerge, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AppHeader() {
  return (
    <header className="flex items-center justify-between p-4 border-b shrink-0 bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10">
          <GitMerge className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-xl font-bold md:text-2xl text-foreground">
          EVM Bridge & Rewards Hub
        </h1>
      </div>
      <Button>
        <Wallet className="w-4 h-4 mr-2" />
        Connect Wallet
      </Button>
    </header>
  );
}
