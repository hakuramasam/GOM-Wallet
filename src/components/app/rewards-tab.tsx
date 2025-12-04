"use client";

import React, { useState } from "react";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Copy, Check, Trophy } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePrivy } from "@privy-io/react-auth";

const redeemFormSchema = z.object({
  points: z.coerce.number().positive("Points must be a positive number."),
});

const MONAD_TOKEN_ADDRESS = "0xe239F765dbA2A9E0eB3EBCcA2Cff8cf4BCf8cb07";

const leaderboardData = [
    { rank: 1, user: '0xAb...c123', points: 1540, isCurrentUser: false },
    { rank: 2, user: 'jane.doe@email.com', points: 1250, isCurrentUser: false },
    { rank: 3, user: 'You', points: 125, isCurrentUser: true },
    { rank: 4, user: '0xCd...e456', points: 980, isCurrentUser: false },
    { rank: 5, user: 'social_user', points: 850, isCurrentUser: false },
    { rank: 6, user: 'another.one@email.com', points: 720, isCurrentUser: false },
    { rank: 7, user: '0xEf...g789', points: 610, isCurrentUser: false },
];

export function RewardsTab() {
  const { toast } = useToast();
  const { user } = usePrivy();
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [points, setPoints] = useState(125);
  const [isCopied, setIsCopied] = useState(false);

  const redeemForm = useForm<z.infer<typeof redeemFormSchema>>({
    resolver: zodResolver(redeemFormSchema),
    defaultValues: {
      points: 0,
    },
  });

  async function onRedeemSubmit(values: z.infer<typeof redeemFormSchema>) {
    if (values.points > points) {
      redeemForm.setError("points", { message: "Not enough points." });
      return;
    }
    setIsRedeeming(true);
    await new Promise((res) => setTimeout(res, 1500));
    setPoints((prev) => prev - values.points);
    setIsRedeeming(false);
    toast({
      title: "Redemption Request Submitted",
      description: `Your request to redeem ${values.points} points has been submitted. Tokens will be claimable after distribution from the treasury.`,
    });
    redeemForm.reset({ points: 0 });
  }

  const copyAddress = () => {
    navigator.clipboard.writeText(MONAD_TOKEN_ADDRESS);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };
  
  const currentUserPoints = leaderboardData.find(u => u.isCurrentUser)?.points || points;

  return (
    <div className="grid max-w-4xl grid-cols-1 gap-8 mx-auto md:grid-cols-2">
      <div className="flex flex-col gap-8">
        <Card className="flex-1">
          <CardHeader>
            <CardTitle>Your Points</CardTitle>
            <CardDescription>
              Complete tasks to earn points, redeemable for Monad tokens.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="text-6xl font-bold text-primary">{currentUserPoints}</div>
            <p className="text-muted-foreground">Points</p>
          </CardContent>
          <CardFooter className="flex-col gap-2 text-sm text-center">
            <p>1 Point = 1 Monad Token</p>
            <div className="flex items-center gap-2 p-2 text-xs rounded-md bg-muted/50">
              <span className="truncate">{MONAD_TOKEN_ADDRESS}</span>
              <Button
                variant="ghost"
                size="icon"
                className="w-6 h-6"
                onClick={copyAddress}
              >
                {isCopied ? (
                  <Check className="w-3 h-3 text-green-500" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </Button>
            </div>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Redeem Points</CardTitle>
            <CardDescription>
              Redeemed points are sent to a temporary smart contract. Tokens will be distributed from the treasury to be claimed.
            </CardDescription>
          </CardHeader>
          <Form {...redeemForm}>
            <form onSubmit={redeemForm.handleSubmit(onRedeemSubmit)}>
              <CardContent>
                <FormField
                  control={redeemForm.control}
                  name="points"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Points to redeem</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Enter amount"
                          {...field}
                          onChange={(e) => field.onChange(e.target.value === '' ? '' : parseFloat(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isRedeeming}
                >
                  {isRedeeming && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  Redeem
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>
      </div>

      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" />
            Reward Points Leaderboard
          </CardTitle>
          <CardDescription>
            See who is at the top of the leaderboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead className="w-[50px]">Rank</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead className="text-right">Points</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {leaderboardData.map((item) => (
                    <TableRow key={item.rank} className={item.isCurrentUser ? 'bg-primary/10' : ''}>
                        <TableCell className="font-medium">{item.rank}</TableCell>
                        <TableCell>{item.isCurrentUser && user ? (user.wallet ? `${user.wallet.address.slice(0, 6)}...${user.wallet.address.slice(-4)}` : (user.email?.address || 'You')) : item.user}</TableCell>
                        <TableCell className="text-right">{item.points}</TableCell>
                    </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
