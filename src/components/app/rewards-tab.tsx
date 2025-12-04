"use client";

import React, { useState, useTransition } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { SOCIAL_PLATFORMS } from "@/lib/constants";
import { Loader2, Sparkles, Copy, Check } from "lucide-react";
import { handleSocialVerification } from "@/app/actions";
import { Textarea } from "@/components/ui/textarea";

const socialFormSchema = z.object({
  platform: z.string().min(1, "Please select a platform."),
  userHandle: z.string().min(1, "User handle is required."),
  taskDescription: z.string().min(30, "Please provide a detailed description and a link (min 30 characters)."),
});

const redeemFormSchema = z.object({
    points: z.coerce.number().positive("Points must be a positive number.")
});


const MONAD_TOKEN_ADDRESS = "0xe239F765dbA2A9E0eB3EBCcA2Cff8cf4BCf8cb07";

export function RewardsTab() {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [points, setPoints] = useState(125);
  const [isCopied, setIsCopied] = useState(false);

  const socialForm = useForm<z.infer<typeof socialFormSchema>>({
    resolver: zodResolver(socialFormSchema),
    defaultValues: { platform: "", userHandle: "", taskDescription: "" },
  });

  const redeemForm = useForm<z.infer<typeof redeemFormSchema>>({
    resolver: zodResolver(redeemFormSchema),
    defaultValues: {
        points: 0,
    }
  });

  function onSocialSubmit(values: z.infer<typeof socialFormSchema>) {
    startTransition(async () => {
      const result = await handleSocialVerification(values);
      if (result.success) {
        setPoints((prev) => prev + (result.points ?? 0));
        toast({
          title: "Task Verified!",
          description: result.message,
        });
        socialForm.reset();
      } else {
        toast({
          variant: "destructive",
          title: "Verification Failed",
          description: result.error,
        });
      }
    });
  }

  async function onRedeemSubmit(values: z.infer<typeof redeemFormSchema>) {
    if (values.points > points) {
        redeemForm.setError("points", { message: "Not enough points." });
        return;
    }
    setIsRedeeming(true);
    await new Promise(res => setTimeout(res, 1500));
    setPoints(prev => prev - values.points);
    setIsRedeeming(false);
    toast({
        title: "Redemption Successful",
        description: `You have redeemed ${values.points} points for ${values.points} Monad tokens.`
    });
    redeemForm.reset({ points: 0 });
  }

  const copyAddress = () => {
    navigator.clipboard.writeText(MONAD_TOKEN_ADDRESS);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }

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
            <div className="text-6xl font-bold text-primary">{points}</div>
            <p className="text-muted-foreground">Points</p>
          </CardContent>
          <CardFooter className="flex-col gap-2 text-sm text-center">
            <p>1 Point = 1 Monad Token</p>
            <div className="flex items-center gap-2 p-2 text-xs rounded-md bg-muted/50">
              <span className="truncate">{MONAD_TOKEN_ADDRESS}</span>
              <Button variant="ghost" size="icon" className="w-6 h-6" onClick={copyAddress}>
                {isCopied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
              </Button>
            </div>
          </CardFooter>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Redeem Points</CardTitle>
                <CardDescription>Exchange your points for Monad tokens.</CardDescription>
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
                                    <Input type="number" placeholder="Enter amount" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                    <CardFooter>
                        <Button type="submit" className="w-full" disabled={isRedeeming}>
                            {isRedeeming && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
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
            <Sparkles className="w-5 h-5 text-primary" />
            Earn More Points
          </CardTitle>
          <CardDescription>
            Verify social media tasks to earn points. Our AI will verify completion.
          </CardDescription>
        </CardHeader>
        <Form {...socialForm}>
          <form onSubmit={socialForm.handleSubmit(onSocialSubmit)}>
            <CardContent className="space-y-4">
              <FormField
                control={socialForm.control}
                name="platform"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Social Platform</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a platform" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {SOCIAL_PLATFORMS.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={socialForm.control}
                name="userHandle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your User Handle</FormLabel>
                    <FormControl>
                      <Input placeholder="@yourhandle" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={socialForm.control}
                name="taskDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Task Description & Link</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., 'I followed @EVMBridge on Twitter and retweeted the pinned post. Link: https://twitter.com/...'"
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Verify Task & Claim Points
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
