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
import { EVM_CHAINS, NATIVE_GAS_TOKENS, TREASURY_CONTRACT_ADDRESS } from "@/lib/constants";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";

const formSchema = z.object({
  recipient: z
    .string()
    .regex(/^0x[a-fA-F0-9]{40}$/, "Invalid wallet address."),
  amount: z.coerce.number().positive("Amount must be positive."),
  chain: z.string().min(1, "Please select a chain."),
});

const tipAmounts = [0.01, 0.05, 0.1, 0.5];

export function TipsTab() {
  const { toast } = useToast();
  const [isSending, setIsSending] = React.useState(false);
  const [blockchainFee, setBlockchainFee] = React.useState(0);
  const [inAppFee, setInAppFee] = React.useState(0);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { recipient: "", amount: 0, chain: "" },
  });
  
  const amountValue = form.watch("amount");

  React.useEffect(() => {
    if (amountValue > 0) {
      // Simulate fee calculation
      const networkFee = amountValue * 0.0002; // Example: 0.02% network fee for tips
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
    const nativeToken = NATIVE_GAS_TOKENS.find(
      (t) => t.chain === values.chain
    );
    toast({
      title: "Tip Sent!",
      description: `Sent ${values.amount} ${nativeToken?.name || 'gas'} to ${values.recipient.slice(0, 6)}...${values.recipient.slice(-4)}. Fees have been sent to the treasury.`,
    });
    form.reset({ recipient: "", amount: 0, chain: "" });
  }
  
  const totalFees = blockchainFee + inAppFee;
  const nativeToken = NATIVE_GAS_TOKENS.find(t => t.chain === form.watch('chain'));

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Send a Tip</CardTitle>
        <CardDescription>
          Show your appreciation by sending tips in native gas tokens. Fees are sent to our treasury: <span className="text-xs font-mono">{TREASURY_CONTRACT_ADDRESS}</span>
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
            <FormField
              control={form.control}
              name="chain"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Chain</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select chain for tip" />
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
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount ({nativeToken?.symbol || 'Gas Token'})</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0.0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <div className="space-y-2">
                <FormLabel>Or select a quick tip amount ({nativeToken?.symbol || 'Gas Token'})</FormLabel>
                <ToggleGroup type="single" onValueChange={(value) => { if (value) { form.setValue("amount", parseFloat(value)) }}} variant="outline">
                    {tipAmounts.map(amount => (
                        <ToggleGroupItem key={amount} value={String(amount)}>
                            {amount}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
             </div>
             {amountValue > 0 && (
                <Card className="text-sm bg-muted/20">
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Network Fee (Est.)</span>
                      <span>{blockchainFee.toFixed(6)} {nativeToken?.symbol}</span>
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
                      <span>{inAppFee.toFixed(6)} {nativeToken?.symbol}</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between font-medium">
                      <span className="text-muted-foreground">Total Fees</span>
                      <span>{totalFees.toFixed(6)} {nativeToken?.symbol}</span>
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
              Send Tip
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
