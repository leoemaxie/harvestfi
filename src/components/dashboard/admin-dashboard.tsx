'use client';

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
import { Button } from '@/components/ui/button';
import { ShieldCheck, Loader2, Users, FileText, BarChart } from 'lucide-react';
import { harvests } from '@/lib/data';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { verifyFarmerAction } from '@/app/actions';
import { useAuth } from '../auth-provider';

// This would typically come from your database
const allFarmers = harvests.reduce((acc, harvest) => {
    if (!acc.find(f => f.id === harvest.farmer.id)) {
        acc.push(harvest.farmer);
    }
    return acc;
}, [] as {id: string, name: string, isVerified: boolean, avatarUrl: string }[]);


export default function AdminDashboard() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [farmers, setFarmers] = useState(allFarmers);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  async function handleVerify(farmerId: string, isVerified: boolean) {
    if (!user) return;
    setVerifyingId(farmerId);
    try {
      await verifyFarmerAction({
        adminId: user.uid,
        farmerId,
        isVerified,
      });

      // Update local state to reflect the change
      setFarmers(farmers.map(f => f.id === farmerId ? { ...f, isVerified } : f));

      toast({
        title: `Farmer ${isVerified ? 'Verified' : 'Un-verified'}`,
        description: `The farmer's status has been updated.`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Verification Failed',
        description: error.message || 'Could not update farmer status.',
      });
    } finally {
      setVerifyingId(null);
    }
  }

  return (
    <>
       <div>
        <h1 className="font-headline text-4xl font-bold tracking-tight">
          Admin Dashboard
        </h1>
        <p className="text-muted-foreground">
          Oversee platform activity and manage user verification.
        </p>
      </div>

       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Farmers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{farmers.length}</div>
            <p className="text-xs text-muted-foreground">
              {farmers.filter(f => f.isVerified).length} verified
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Listings
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{harvests.length}</div>
             <p className="text-xs text-muted-foreground">
              Across all farmers
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Funded</CardTitle>
            <BarChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$125,430</div>
            <p className="text-xs text-muted-foreground">
              +15.2% from last month
            </p>
          </CardContent>
        </Card>
      </div>


      <Card>
        <CardHeader>
          <CardTitle>Farmer Verification</CardTitle>
          <CardDescription>
            Approve or revoke verification status for farmers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Farmer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {farmers.map((farmer) => (
                <TableRow key={farmer.id}>
                  <TableCell className="font-medium">{farmer.name}</TableCell>
                  <TableCell>
                    {farmer.isVerified ? (
                      <Badge>Verified</Badge>
                    ) : (
                      <Badge variant="secondary">Not Verified</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant={farmer.isVerified ? 'destructive' : 'default'}
                      size="sm"
                      onClick={() => handleVerify(farmer.id, !farmer.isVerified)}
                      disabled={verifyingId === farmer.id}
                    >
                      {verifyingId === farmer.id ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <ShieldCheck className="mr-2 h-4 w-4" />
                      )}
                      {farmer.isVerified ? 'Revoke' : 'Verify'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
