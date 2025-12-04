"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Info, Loader2 } from "lucide-react";
import React from "react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { EVM_CHAINS, ERC20_TOKENS, TREASURY_CONTRACT_ADDRESS } from "@/lib/constants";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";

const formSchema = z.object({
  recipient: z
    .string()
    .regex(/^0x[a-fA-F0-9]{40}$/, "Invalid wallet address."),
  amount: z.coerce.number().positive("Amount must be positive."),
  chain: z.string().min(1, "Please select a chain."),
  token: z.string().min(1, "Please select a token."),
});

export function SendTab() {
  const { toast } = useToast();
  const [isSending, setIsSending] = React.useState(false);
  const [blockchainFee, setBlockchainFee] = React.useState(0);
  const [inAppFee, setInAppFee] = React.useState(0);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { recipient: "", amount: 0, chain: "", token: "" },
  });

  const amountValue = form.watch("amount");

  React.useEffect(() => {
    if (amountValue > 0) {
      // Simulate fee calculation
      const networkFee = amountValue * 0.0005; // Example: 0.05% network fee
      const appFee = amountValue * 0.00005; // 0.005% of total value sent

      setBlockchainFee(networkFee);
      setInAppFee(appFee);
    } else {
      setBlockchainFee(0);
      setInAppFee(0);
    }
  }, [amountValue]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSending(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsSending(false);
    toast({
      title: "Transaction Sent",
      description: `Sent ${values.amount} ${
        ERC20_TOKENS.find((t) => t.id === values.token)?.name
      } to ${values.recipient.slice(0, 6)}...${values.recipient.slice(-4)}. Fees have been sent to the treasury.`,
    });
    form.reset({ recipient: "", amount: 0, chain: "", token: "" });
  }
  
  const totalFees = blockchainFee + inAppFee;

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Cross-Chain Send</CardTitle>
        <CardDescription>
          Send tokens to any address on any supported EVM chain. Fees are sent to our treasury: <span className="text-xs font-mono">{TREASURY_CONTRACT_ADDRESS}</span>
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="recipient"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recipient Address</FormLabel>
                  <FormControl>
                    <Input placeholder="0x..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <FormField
                control={form.control}
                name="chain"
                render={({ field }) => (
                  <FormItem className="md:col-span-1">
                    <FormLabel>Chain</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select chain" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {EVM_CHAINS.map((chain) => (
                          <SelectItem key={chain.id} value={chain.id}>
                            {chain.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="token"
                render={({ field }) => (
                  <FormItem className="md:col-span-1">
                    <FormLabel>Token</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select token" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ERC20_TOKENS.map((token) => (
                          <SelectItem key={token.id} value={token.id}>
                            {token.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem className="md:col-span-1">
                    <FormLabel>Amount</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="0.0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             {amountValue > 0 && (
              <Card className="text-sm bg-muted/20">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Network Fee (Est.)</span>
                    <span>{blockchainFee.toFixed(6)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <span>In-app Fee</span>
                       <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="w-3 h-3" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>A 0.005% fee on the total value sent.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <span>{inAppFee.toFixed(6)}</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between font-medium">
                    <span className="text-muted-foreground">Total Fees</span>
                    <span>{totalFees.toFixed(6)}</span>
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isSending || !(amountValue > 0)}>
              {isSending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Send Tokens
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}

    