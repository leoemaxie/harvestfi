'use client';

import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import type { Harvest } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Leaf, ShieldCheck, TrendingUp, Loader2 } from 'lucide-react';
import { useAuth } from './auth-provider';
import { useToast } from '@/hooks/use-toast';
import { purchaseHarvestTokensAction } from '@/app/actions';
import { useState } from 'react';

type HarvestCardProps = {
  harvest: Harvest;
};

export function HarvestCard({ harvest }: HarvestCardProps) {
  const [isFunding, setIsFunding] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const fundingPercentage = (harvest.fundingRaised / harvest.fundingGoal) * 100;
  const riskColor =
    harvest.riskIndex < 40
      ? 'bg-green-500/20 text-green-700 border-green-500/30'
      : harvest.riskIndex < 70
      ? 'bg-yellow-500/20 text-yellow-700 border-yellow-500/30'
      : 'bg-red-500/20 text-red-700 border-red-500/30';
  
  const handleFund = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Not authenticated',
        description: 'You need to be logged in to fund a harvest.',
      });
      return;
    }
    
    // This is a placeholder for a real purchase flow.
    // In a real app, you would prompt the user for the amount,
    // their Hedera account details, and handle the transaction.
    const purchaseAmount = 100; // Example amount in tokens
    const hbarAmount = 5; // Example equivalent HBAR amount
    
    // IMPORTANT: These would come from a secure source, not hardcoded.
    // This is for demonstration purposes only.
    const investorAccountId = process.env.NEXT_PUBLIC_HEDERA_INVESTOR_ACCOUNT_ID;
    const investorPrivateKey = process.env.NEXT_PUBLIC_HEDERA_INVESTOR_PRIVATE_KEY;
    
    if (!investorAccountId || !investorPrivateKey || !harvest.id) {
        toast({
            variant: 'destructive',
            title: 'Configuration Error',
            description: 'Investor Hedera credentials or harvest token ID are not set.'
        });
        return;
    }

    setIsFunding(true);
    try {
      const result = await purchaseHarvestTokensAction({
        investorId: user.uid,
        investorAccountId,
        investorPrivateKey,
        tokenId: harvest.id, // Assuming harvest.id is the Hedera Token ID
        amount: purchaseAmount,
        hbarAmount: hbarAmount,
      });

      toast({
        title: 'Funding Successful!',
        description: `Transaction hash: ${result.transactionHash}`,
      });

      // Here you would typically refetch the harvest data to show updated funding progress
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Funding Failed',
        description: error.message || 'Could not complete the transaction. Please try again.',
      });
    } finally {
      setIsFunding(false);
    }
  };

  return (
    <Card className="overflow-hidden flex flex-col transition-all hover:shadow-lg">
      <CardHeader className="p-0 relative">
        <Image
          src={harvest.imageUrl}
          alt={harvest.name}
          width={600}
          height={400}
          className="object-cover w-full h-48"
          data-ai-hint={harvest.imageHint}
        />
        <div className="absolute top-2 right-2 flex gap-2">
          {harvest.isGreen && (
            <Badge
              variant="outline"
              className="bg-background/80 backdrop-blur-sm border-primary/50 text-primary gap-1"
            >
              <Leaf className="h-3 w-3" />
              Green
            </Badge>
          )}
          <Badge
            variant="outline"
            className={cn('bg-background/80 backdrop-blur-sm gap-1', riskColor)}
          >
            <TrendingUp className="h-3 w-3" />
            Risk: {harvest.riskIndex}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="font-headline text-2xl mb-1">{harvest.name}</CardTitle>
        <CardDescription className="mb-4">{harvest.location}</CardDescription>

        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <Avatar className="h-6 w-6">
            <AvatarImage src={harvest.farmer.avatarUrl} alt={harvest.farmer.name} />
            <AvatarFallback>{harvest.farmer.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <span className="font-medium">{harvest.farmer.name}</span>
          {harvest.farmer.isVerified && (
            <ShieldCheck className="h-4 w-4 text-primary" />
          )}
        </div>

        <div>
          <div className="flex justify-between items-end mb-1">
            <span className="text-sm font-medium">
              ${harvest.fundingRaised.toLocaleString()}
            </span>
            <span className="text-sm text-muted-foreground">
              ${harvest.fundingGoal.toLocaleString()}
            </span>
          </div>
          <Progress value={fundingPercentage} aria-label={`${fundingPercentage.toFixed(0)}% funded`} />
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button 
          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-headline text-lg"
          onClick={handleFund}
          disabled={isFunding}
        >
          {isFunding ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          {isFunding ? 'Processing...' : 'Fund Harvest'}
        </Button>
      </CardFooter>
    </Card>
  );
}
