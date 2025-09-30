'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DollarSign,
  Lightbulb,
  Loader2,
  Sparkles,
  Sprout,
  TrendingUp,
  Users,
} from 'lucide-react';
import { harvests } from '@/lib/data';
import { useAuth } from '../auth-provider';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import {
  createHarvestTokenAction,
  getFundingSuggestion,
} from '@/app/actions';
import type { FundingGoalsOutput } from '@/ai/flows/ai-advisor-for-farmer-profile';
import { Progress } from '../ui/progress';

const formSchema = z.object({
  crop: z.string().min(2, { message: 'Crop type is required.' }),
  soilType: z.string().min(2, { message: 'Soil type is required.' }),
  historicalYield: z.coerce
    .number()
    .positive({ message: 'Yield must be a positive number.' }),
  weatherData: z
    .string()
    .min(10, { message: 'Please describe recent weather conditions.' }),
});

export default function FarmerDashboard() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isTokenizing, setIsTokenizing] = useState(false);
  const [result, setResult] = useState<FundingGoalsOutput | null>(null);
  const { toast } = useToast();

  const myHarvests = user ? harvests.filter((h) => h.farmer.id === 'f1') : [];
  const myFarmerProfile = myHarvests.length > 0 ? myHarvests[0].farmer : null;
  const isVerified = myFarmerProfile?.isVerified ?? false;
  const myReputation = myFarmerProfile?.reputation ?? 0;
  const totalRaised = myHarvests.reduce((acc, h) => acc + h.fundingRaised, 0);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      crop: 'Arabica Coffee',
      soilType: 'Volcanic Loam',
      historicalYield: 1500,
      weatherData: 'Consistent rainfall, mild temperatures',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await getFundingSuggestion(values);
      setResult(response);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description:
          'Failed to get funding suggestion. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleTokenize() {
    if (!result || !user) return;
    setIsTokenizing(true);
    const formValues = form.getValues();

    try {
      const tokenData = {
        name: `${formValues.crop} Harvest Token`,
        symbol: `${formValues.crop.substring(0, 3).toUpperCase()}HT`,
        initialSupply: result.suggestedFundingGoal,
        metadata: {
          farmerId: user.uid,
          cropType: formValues.crop,
          yieldEstimate: formValues.historicalYield,
          fundingGoal: result.suggestedFundingGoal,
          harvestSeason: 'Q4 2024', // This could be a form field
        },
      };

      const response = await createHarvestTokenAction(tokenData);

      toast({
        title: 'Harvest Tokenized!',
        description: `Your token ID is ${response.tokenId}. It is now ready for funding.`,
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Tokenization Failed',
        description:
          'Could not create the harvest token. Please check your Hedera setup and try again.',
      });
    } finally {
      setIsTokenizing(false);
    }
  }

  return (
    <>
      <div>
        <h1 className="font-headline text-4xl font-bold tracking-tight">
          Welcome, {user?.displayName || 'Farmer'}!
        </h1>
        <p className="text-muted-foreground">
          Manage your harvests, profile, and funding progress.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Profile Overview</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="flex items-center gap-4">
            <Users className="h-8 w-8 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Reputation Score</p>
              <p className="text-2xl font-bold">{myReputation}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <TrendingUp className="h-8 w-8 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">Total Raised</p>
              <p className="text-2xl font-bold">
                ${totalRaised.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Sprout className="h-8 w-8 text-muted-foreground" />
            <div>
              <p className="text-sm text-muted-foreground">
                Verification Status
              </p>
              {isVerified ? (
                <Badge>Verified</Badge>
              ) : (
                <Badge variant="secondary">Not Verified</Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div>
        <h2 className="font-headline text-3xl font-bold tracking-tight">
          Your Active Harvests
        </h2>
        <p className="text-muted-foreground">
          Track the funding progress of your tokenized harvests.
        </p>
      </div>

      {myHarvests.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {myHarvests.map((harvest) => (
            <Card key={harvest.id}>
              <CardHeader>
                <CardTitle>{harvest.name}</CardTitle>
                <CardDescription>{harvest.location}</CardDescription>
              </CardHeader>
              <CardContent>
                <div>
                  <div className="flex justify-between items-end mb-1">
                    <span className="text-sm font-medium text-primary">
                      ${harvest.fundingRaised.toLocaleString()}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      ${harvest.fundingGoal.toLocaleString()}
                    </span>
                  </div>
                  <Progress
                    value={
                      (harvest.fundingRaised / harvest.fundingGoal) * 100
                    }
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground col-span-full border-2 border-dashed rounded-lg">
          <p>You have no active harvests.</p>
          <p className="text-sm">
            Create a new harvest listing to get started.
          </p>
        </div>
      )}

      <Card>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">
                Create a New Harvest Listing
              </CardTitle>
              <CardDescription>
                Provide information about your farm to get an AI-powered funding
                recommendation and tokenize your harvest.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2">
              <FormField
                control={form.control}
                name="crop"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Crop Type</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Arabica Coffee" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="soilType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Soil Type</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Volcanic Loam" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="historicalYield"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Historical Yield (kg/hectare)</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="1500" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="weatherData"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recent Weather</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Consistent rainfall, mild temperatures"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Describe the conditions over the last 3 months.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button
                type="submit"
                disabled={isLoading}
                className="bg-accent hover:bg-accent/90 text-accent-foreground font-headline text-lg"
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Get AI Suggestion
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      {result && (
        <Card className="bg-primary/10">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2">
              <Lightbulb className="text-accent" />
              AI Recommendation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline gap-2">
              <DollarSign className="h-8 w-8 text-primary" />
              <span className="text-4xl font-bold text-primary">
                ${result.suggestedFundingGoal.toLocaleString()}
              </span>
            </div>
            <p className="text-muted-foreground">{result.reasoning}</p>
          </CardContent>
          <CardFooter>
            <Button
              onClick={handleTokenize}
              disabled={isTokenizing}
              className="font-headline text-lg"
            >
              {isTokenizing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sprout className="mr-2 h-4 w-4" />
              )}
              Tokenize this Harvest
            </Button>
          </CardFooter>
        </Card>
      )}
    </>
  );
}
