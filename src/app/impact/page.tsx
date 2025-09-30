'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2, Sparkles, Wind } from 'lucide-react';
import { getImpactReport } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { GenerateImpactReportOutput } from '@/ai/flows/gamified-impact-tracking';
import { Textarea } from '@/components/ui/textarea';

const formSchema = z.object({
  hectaresFunded: z.coerce
    .number()
    .positive({ message: 'Hectares must be a positive number.' }),
  cropType: z.string().min(2, { message: 'Crop type is required.' }),
  familiesSustained: z.coerce
    .number()
    .int()
    .positive({ message: 'Must be a positive number.' }),
});

export default function ImpactPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GenerateImpactReportOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hectaresFunded: 5,
      cropType: 'Maize',
      familiesSustained: 3,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await getImpactReport(values);
      setResult(response);
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description:
          'Failed to generate impact report. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-headline text-4xl font-bold tracking-tight">
          Your Impact Story
        </h1>
        <p className="text-muted-foreground">
          See the real-world difference your investments are making.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <Card>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <CardHeader>
                <CardTitle className="font-headline text-2xl">
                  Generate Report
                </CardTitle>
                <CardDescription>
                  Enter your investment details to create a shareable impact
                  story.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="hectaresFunded"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hectares Funded</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="cropType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Crop Type</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="familiesSustained"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Families Sustained</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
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
                    <Wind className="mr-2 h-4 w-4" />
                  )}
                  Tell My Story
                </Button>
              </CardFooter>
            </form>
          </Form>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">
              AI Generated Report
            </CardTitle>
            <CardDescription>
              Your investment, brought to life.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow">
            {isLoading && (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            )}
            {!isLoading && !result && (
              <div className="flex items-center justify-center h-full text-center text-muted-foreground p-8 border-2 border-dashed rounded-lg">
                <p>Your impact report will appear here.</p>
              </div>
            )}
            {result && (
              <div className="prose prose-lg prose-p:text-foreground prose-strong:text-primary">
                <p>{result.impactReport}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
