
'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, Landmark, ShoppingCart } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { getTransactionHistoryAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

type Transaction = {
    id: string;
    type: 'PURCHASE' | 'REDEMPTION';
    tokenId: string;
    amount: number;
    hbarAmount?: number;
    timestamp: string;
    redemptionType?: 'CASH' | 'PRODUCE';
}

export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [history, setHistory] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      if (!user) return;
      setIsLoading(true);
      try {
        const result = await getTransactionHistoryAction(user.uid);
        setHistory(result as Transaction[]);
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Failed to fetch history',
          description: error.message || 'Could not load transaction history.',
        });
      } finally {
        setIsLoading(false);
      }
    }

    if (user) {
      fetchHistory();
    }
  }, [user, toast]);

  if (authLoading || isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-headline text-4xl font-bold tracking-tight">
          Transaction History
        </h1>
        <p className="text-muted-foreground">
          A record of all your on-chain activities.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Ledger</CardTitle>
          <CardDescription>
            All purchases and redemptions are recorded on the Hedera network for transparency.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {history.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell>
                    <Badge variant={tx.type === 'PURCHASE' ? 'default' : 'secondary'}>
                      {tx.type === 'PURCHASE' ? <ShoppingCart className="mr-1 h-3 w-3" /> : <Landmark className="mr-1 h-3 w-3" />}
                      {tx.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">
                    <p>Token ID: {tx.tokenId}</p>
                    {tx.redemptionType && <p className='text-xs text-muted-foreground'>Type: {tx.redemptionType}</p>}
                  </TableCell>
                  <TableCell>
                    {tx.type === 'PURCHASE' ? `${tx.hbarAmount} HBAR` : `${tx.amount} Tokens`}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {format(new Date(tx.timestamp), 'PPpp')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          ) : (
             <div className="text-center py-12 text-muted-foreground">
                <p>You have no transactions yet.</p>
                <p className="text-sm">Start by funding a harvest in the marketplace.</p>
             </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
