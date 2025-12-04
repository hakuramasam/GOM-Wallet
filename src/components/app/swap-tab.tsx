"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { ArrowDown, Loader2 } from "lucide-react";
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
} from "@/lib/constants";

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

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { fromAmount: 0 },
  });

  const fromAmountValue = form.watch("fromAmount");

  React.useEffect(() => {
    if (fromAmountValue > 0) {
      // Simulate price calculation
      setToAmount((fromAmountValue * 0.995).toFixed(5));
    } else {
      setToAmount("0.00");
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
      } for ${NATIVE_GAS_TOKENS.find((t) => t.id === values.toToken)?.name}.`,
    });
    form.reset();
    setToAmount("0.00");
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Token Swap</CardTitle>
        <CardDescription>
          Swap any ERC20 token to native gas tokens across EVM chains.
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
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isSwapping}>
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
