import { ArrowRightLeft, Send, Gift, Star } from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import { AppHeader } from "@/components/app/header";
import { SwapTab } from "@/components/app/swap-tab";
import { SendTab } from "@/components/app/send-tab";
import { TipsTab } from "@/components/app/tips-tab";
import { RewardsTab } from "@/components/app/rewards-tab";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-1 w-full p-4 mx-auto md:p-8 max-w-7xl">
        <Tabs defaultValue="swap" className="w-full">
          <TabsList className="grid w-full grid-cols-2 gap-2 md:grid-cols-4 h-auto">
            <TabsTrigger value="swap" className="py-2.5">
              <ArrowRightLeft className="w-4 h-4 mr-2" />
              Swap
            </TabsTrigger>
            <TabsTrigger value="send" className="py-2.5">
              <Send className="w-4 h-4 mr-2" />
              Send
            </TabsTrigger>
            <TabsTrigger value="tips" className="py-2.5">
              <Gift className="w-4 h-4 mr-2" />
              Tips
            </TabsTrigger>
            <TabsTrigger value="rewards" className="py-2.5">
              <Star className="w-4 h-4 mr-2" />
              Rewards
            </TabsTrigger>
          </TabsList>
          <div className="pt-8">
            <TabsContent value="swap">
              <SwapTab />
            </TabsContent>
            <TabsContent value="send">
              <SendTab />
            </TabsContent>
            <TabsContent value="tips">
              <TipsTab />
            </TabsContent>
            <TabsContent value="rewards">
              <RewardsTab />
            </TabsContent>
          </div>
        </Tabs>
      </main>
    </div>
  );
}
