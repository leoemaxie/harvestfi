'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/components/auth-provider';
import { ArrowRight, Leaf, TrendingUp, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export type Role = 'investor' | 'farmer' | 'admin';

export default function OnboardingRolePage() {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  const handleRoleSelect = (role: Role) => {
    setSelectedRole(role);
  };

  const handleContinue = () => {
    if (!selectedRole) {
      toast({
        variant: 'destructive',
        title: 'Please select a role',
        description: 'You need to choose whether you are an investor, a farmer, or an admin.',
      });
      return;
    }
    // In a real app, you'd save this role to the user's profile.
    // For now, we'll store it in localStorage to pass between steps.
    localStorage.setItem('onboardingRole', selectedRole);
    router.push('/onboarding/personal-details');
  };

  if (!user) {
    return null; // Or a loading spinner
  }

  return (
    <Card className="w-full max-w-3xl">
      <CardHeader className="text-center">
        <CardTitle className="font-headline text-2xl">
          Welcome, {user.displayName || user.email}!
        </CardTitle>
        <CardDescription>
          To get started, please tell us who you are. This will help us tailor your experience.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <RoleCard
            role="investor"
            title="I'm an Investor"
            description="I want to discover and fund agricultural projects."
            icon={<TrendingUp className="w-8 h-8" />}
            selectedRole={selectedRole}
            onSelect={handleRoleSelect}
          />
          <RoleCard
            role="farmer"
            title="I'm a Farmer"
            description="I'm looking for funding for my agricultural projects."
            icon={<Leaf className="w-8 h-8" />}
            selectedRole={selectedRole}
            onSelect={handleRoleSelect}
          />
          <RoleCard
            role="admin"
            title="I'm an Admin"
            description="I'm here to verify farmers and manage the platform."
            icon={<Shield className="w-8 h-8" />}
            selectedRole={selectedRole}
            onSelect={handleRoleSelect}
          />
        </div>
        <Button
          onClick={handleContinue}
          disabled={!selectedRole}
          className="w-full font-headline text-lg"
        >
          Continue <ArrowRight className="ml-2" />
        </Button>
      </CardContent>
    </Card>
  );
}

function RoleCard({
  role,
  title,
  description,
  icon,
  selectedRole,
  onSelect,
}: {
  role: Role;
  title: string;
  description: string;
  icon: React.ReactNode;
  selectedRole: Role | null;
  onSelect: (role: Role) => void;
}) {
  const isSelected = selectedRole === role;
  return (
    <div
      className={cn(
        'p-6 rounded-lg border-2 cursor-pointer transition-all text-center h-full flex flex-col justify-center',
        isSelected
          ? 'border-primary bg-primary/10 shadow-lg'
          : 'border-border hover:border-primary/50 hover:bg-muted/50'
      )}
      onClick={() => onSelect(role)}
    >
      <div className={cn("mx-auto w-fit rounded-full p-3 mb-4", isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
        {icon}
      </div>
      <h3 className="font-headline text-xl font-semibold mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
