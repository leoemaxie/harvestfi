'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  RadioGroup,
  RadioGroupItem,
} from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DollarSign, Leaf, TrendingUp, HandCoins, Wheat, Loader2 } from 'lucide-react';
import { featuredHarvests, harvests } from '@/lib/data';
import { HarvestCard } from '@/components/harvest-card';
import { useAuth } from '../auth-provider';
import { Button } from '../ui/button';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { redeemHarvestTokensAction } from '@/app/actions';
import type { Harvest } from '@/lib/types';


// Mock data for investor's portfolio - this should come from a dynamic data source in a real app
const myInvestments: {harvest: Harvest, tokens: number}[] = [
    { harvest: harvests[0], tokens: 50 },
    { harvest: harvests[2], tokens: 100 },
];


export default function InvestorDashboard() {
  const { user } = useAuth();
  
  // These would be calculated from dynamic data
  const totalInvested = 1250;
  const greenFarmsFunded = 2;


  return (
    <>
      <div>
        <h1 className="font-headline text-4xl font-bold tracking-tight">
          Welcome, {user?.displayName || 'Investor'}!
        </h1>
        <p className="text-muted-foreground">
          Your dashboard for funding the future of agriculture.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalInvested.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              +10% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Investments
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{myInvestments.length}</div>
            <p className="text-xs text-muted-foreground">
              {myInvestments.length > 0 ? "+1 since last week" : "Start by funding a harvest!"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Your Green Impact</CardTitle>
            <Leaf className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{greenFarmsFunded}</div>
            <p className="text-xs text-muted-foreground">
              eco-friendly farms funded
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="market">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="market">Featured Harvests</TabsTrigger>
          <TabsTrigger value="portfolio">My Portfolio</TabsTrigger>
        </TabsList>
        <TabsContent value="market">
          <div className="mt-4">
             <h2 className="font-headline text-3xl font-bold tracking-tight">
              Featured Harvests
            </h2>
            <p className="text-muted-foreground">
              Opportunities hand-picked for their potential and impact.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3 mt-4">
            {featuredHarvests.map((harvest) => (
              <HarvestCard key={harvest.id} harvest={harvest} />
            ))}
          </div>
        </TabsContent>
        <TabsContent value="portfolio">
           <div className="mt-4">
            <h2 className="font-headline text-3xl font-bold tracking-tight">
              My Portfolio
            </h2>
            <p className="text-muted-foreground">
              Manage your active investments and redeem your tokens.
            </p>
          </div>
           {myInvestments.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3 mt-4">
                {myInvestments.map(investment => (
                    <RedemptionCard key={investment.harvest.id} investment={investment} />
                ))}
            </div>
           ) : (
             <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg mt-4">
                <p>You haven't invested in any harvests yet.</p>
                <p className="text-sm">Explore the marketplace to get started.</p>
             </div>
           )}
        </TabsContent>
      </Tabs>
    </>
  );
}


function RedemptionCard({ investment }: { investment: {harvest: Harvest, tokens: number} }) {
    const [open, setOpen] = useState(false);
    const [isRedeeming, setIsRedeeming] = useState(false);
    const [redemptionType, setRedemptionType] = useState<'CASH' | 'PRODUCE'>('CASH');
    const { user } = useAuth();
    const { toast } = useToast();

    const handleRedeem = async () => {
        if (!user) return;
        setIsRedeeming(true);
        try {
            await redeemHarvestTokensAction({
                investorId: user.uid,
                tokenId: investment.harvest.id,
                amount: investment.tokens,
                redemptionType,
            });
            toast({
                title: 'Redemption Successful!',
                description: `Your ${investment.tokens} tokens have been redeemed for ${redemptionType.toLowerCase()}.`
            });
            setOpen(false);
            // Here you would refetch portfolio data in a real app
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Redemption Failed',
                description: error.message || 'Could not complete the redemption.',
            });
        } finally {
            setIsRedeeming(false);
        }
    }


    return (
        <Card className="overflow-hidden flex flex-col">
            <CardHeader className="p-0">
                <Image
                src={investment.harvest.imageUrl}
                alt={investment.harvest.name}
                width={600}
                height={400}
                className="object-cover w-full h-40"
                data-ai-hint={investment.harvest.imageHint}
                />
            </CardHeader>
            <CardContent className="p-4 flex-grow">
                 <CardTitle className="font-headline text-xl mb-2">{investment.harvest.name}</CardTitle>
                 <div className="text-sm text-muted-foreground">
                    <p>Tokens Held: <span className="font-bold text-foreground">{investment.tokens}</span></p>
                    <p>Status: <span className="font-bold text-green-600">Harvest Complete</span></p>
                 </div>
            </CardContent>
            <CardFooter className="p-4 pt-0">
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button className="w-full" disabled={investment.harvest.fundingRaised < investment.harvest.fundingGoal}>
                            <HandCoins className="mr-2" /> Redeem Tokens
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Redeem Your Tokens</DialogTitle>
                            <DialogDescription>
                                Choose how you'd like to receive your returns for the {investment.harvest.name} harvest.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <p>You are redeeming <span className="font-bold">{investment.tokens} tokens</span>.</p>
                            <RadioGroup defaultValue="CASH" onValueChange={(value: 'CASH' | 'PRODUCE') => setRedemptionType(value)}>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="CASH" id="cash" />
                                    <Label htmlFor="cash" className="flex items-center gap-2 cursor-pointer"><DollarSign /> Simulated Cash Payout</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="PRODUCE" id="produce" />
                                    <Label htmlFor="produce" className="flex items-center gap-2 cursor-pointer"><Wheat /> Claim Physical Produce</Label>
                                </div>
                            </RadioGroup>
                        </div>
                        <DialogFooter>
                            <Button variant="ghost" onClick={() => setOpen(false)} disabled={isRedeeming}>Cancel</Button>
                            <Button onClick={handleRedeem} disabled={isRedeeming}>
                                {isRedeeming && <Loader2 className="mr-2 animate-spin" />}
                                Confirm Redemption
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </CardFooter>
        </Card>
    );
}
