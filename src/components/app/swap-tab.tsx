"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { ArrowDown, Info, Loader2 } from "lucide-react";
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
import {
  EVM_CHAINS,
  ERC20_TOKENS,
  NATIVE_GAS_TOKENS,
  TREASURY_CONTRACT_ADDRESS,
} from "@/lib/constants";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";

const formSchema = z.object({
  fromAmount: z.coerce.number().positive("Amount must be positive."),
  fromChain: z.string().min(1, "Please select a chain."),
  fromToken: z.string().min(1, "Please select a token."),
  toChain: z.string().min(1, "Please select a chain."),
  toToken: z.string().min(1, "Please select a token."),
});

export function SwapTab() {
  const { toast } = useToast();
  const [isSwapping, setIsSwapping] = React.useState(false);
  const [toAmount, setToAmount] = React.useState("0.00");
  const [blockchainFee, setBlockchainFee] = React.useState(0);
  const [platformFee, setPlatformFee] = React.useState(0);
  const [inAppFee, setInAppFee] = React.useState(0);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { fromAmount: 0, fromChain: "", fromToken: "", toChain: "", toToken: "" },
  });

  const fromAmountValue = form.watch("fromAmount");

  React.useEffect(() => {
    if (fromAmountValue > 0) {
      // Simulate fee calculation
      const networkFee = fromAmountValue * 0.001; // Example: 0.1% network fee
      const serviceFee = fromAmountValue * 0.0015; // Example: 0.15% service platform fee

      const appFee =
        networkFee * 0.001 + // 0.1% of Blockchain Network Fee
        serviceFee * 0.001 + // 0.1% of service platforms Fee
        fromAmountValue * 0.00005; // 0.005% of total swapped values

      const totalFee = networkFee + serviceFee + appFee;
      
      setBlockchainFee(networkFee);
      setPlatformFee(serviceFee);
      setInAppFee(appFee);
      
      const receivedAmount = fromAmountValue - totalFee;
      setToAmount(receivedAmount > 0 ? receivedAmount.toFixed(5) : "0.00");
    } else {
      setToAmount("0.00");
      setBlockchainFee(0);
      setPlatformFee(0);
      setInAppFee(0);
    }
  }, [fromAmountValue]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSwapping(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsSwapping(false);
    toast({
      title: "Swap Submitted",
      description: `Swapping ${values.fromAmount} ${
        ERC20_TOKENS.find((t) => t.id === values.fromToken)?.name
      } for an estimated ${toAmount} ${
        NATIVE_GAS_TOKENS.find((t) => t.id === values.toToken)?.name
      }. Fees will be sent to the treasury.`,
    });
    form.reset({ fromAmount: 0, fromChain: "", fromToken: "", toChain: "", toToken: "" });
    setToAmount("0.00");
  }

  const totalFees = blockchainFee + platformFee + inAppFee;

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Token Swap</CardTitle>
        <CardDescription>
          Swap any ERC20 token to native gas tokens across EVM chains. Fees are sent to our treasury: <span className="text-xs font-mono">{TREASURY_CONTRACT_ADDRESS}</span>
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <div className="p-4 space-y-4 rounded-md bg-muted/30">
              <FormField
                control={form.control}
                name="fromAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>You send</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0.0"
                        className="text-2xl h-14"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="fromChain"
                  render={({ field }) => (
                    <FormItem>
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
                  name="fromToken"
                  render={({ field }) => (
                    <FormItem>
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
              </div>
            </div>

            <div className="flex items-center justify-center -my-3">
              <div className="z-10 p-1 rounded-full bg-background">
                <Button type="button" variant="outline" size="icon" className="rounded-full" onClick={() => { /* Swap logic */ }}>
                    <ArrowDown className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="p-4 space-y-4 rounded-md bg-muted/30">
              <FormItem>
                <FormLabel>You receive (estimated)</FormLabel>
                <FormControl>
                  <Input
                    readOnly
                    value={toAmount}
                    className="text-2xl h-14 bg-background"
                  />
                </FormControl>
              </FormItem>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="toChain"
                  render={({ field }) => (
                    <FormItem>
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
                  name="toToken"
                  render={({ field }) => (
                    <FormItem>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select gas token" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {NATIVE_GAS_TOKENS.map((token) => (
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
              </div>
            </div>

            {fromAmountValue > 0 && (
              <Card className="text-sm bg-muted/20">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Network Fee</span>
                    <span>{blockchainFee.toFixed(6)}</span>
                  </div>
                   <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Platform Fee</span>
                    <span>{platformFee.toFixed(6)}</span>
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
                            <p className="max-w-xs text-pretty">
                              0.1% of Network Fee + 0.1% of Platform Fee + 0.005% of swap value.
                            </p>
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
            <Button type="submit" className="w-full" disabled={isSwapping || !(fromAmountValue > 0)}>
              {isSwapping && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Swap Tokens
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
