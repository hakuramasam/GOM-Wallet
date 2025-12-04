"use client";

import { GitMerge, Wallet, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePrivy } from "@privy-io/react-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function AppHeader() {
  const {
    ready,
    authenticated,
    user,
    login,
    logout,
  } = usePrivy();

  const userInitial = user?.email?.charAt(0) || user?.wallet?.address.charAt(0) || "?";
  const userDisplayName = user?.email?.address || (user?.wallet ? `${user.wallet.address.slice(0, 6)}...${user.wallet.address.slice(-4)}` : "User");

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
      
      {!ready ? (
        <Button disabled>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Loading...
        </Button>
      ) : !authenticated ? (
        <Button onClick={login}>
          <Wallet className="w-4 h-4 mr-2" />
          Connect Wallet
        </Button>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2">
              <Avatar className="w-8 h-8">
                  <AvatarFallback>{userInitial.toUpperCase()}</AvatarFallback>
              </Avatar>
              <span>{userDisplayName}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem disabled>
              {userDisplayName}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout}>
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </header>
  );
}
