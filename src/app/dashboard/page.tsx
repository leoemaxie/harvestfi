'use client';

import { useAuth } from '@/components/auth-provider';
import { Loader2 } from 'lucide-react';
import FarmerDashboard from '@/components/dashboard/farmer-dashboard';
import InvestorDashboard from '@/components/dashboard/investor-dashboard';
import AdminDashboard from '@/components/dashboard/admin-dashboard';

export default function DashboardPage() {
  const { role, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const renderDashboard = () => {
    switch (role) {
      case 'farmer':
        return <FarmerDashboard />;
      case 'investor':
        return <InvestorDashboard />;
      case 'admin':
        return <AdminDashboard />;
      default:
        // Fallback for when role is not yet defined or for other roles
        return <InvestorDashboard />;
    }
  };

  return <div className="flex flex-col gap-8">{renderDashboard()}</div>;
}
