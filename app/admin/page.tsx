'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Loader2, Users, CreditCard, Settings, Package, BarChart3, Home } from 'lucide-react';
import StudioHeader from '@/components/studio-header';
import UserManagementTab from '@/components/admin/UserManagementTab';
import SubscriptionsTab from '@/components/admin/SubscriptionsTab';
import PlansTab from '@/components/admin/PlansTab';
import IntegrationsTab from '@/components/admin/IntegrationsTab';
import StatisticsTab from '@/components/admin/StatisticsTab';
import LandingTab from '@/components/admin/LandingTab';

type TabType = 'landing' | 'users' | 'plans' | 'subscriptions' | 'integrations' | 'statistics';

export default function AdminDashboard() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('landing');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    if (status === 'authenticated') {
      // Check if user is admin
      if (!(session?.user as any)?.isAdmin) {
        router.push('/studio');
        return;
      }
      setLoading(false);
    }
  }, [status, session, router]);

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'landing', label: 'Landing Page', icon: <Home className="w-5 h-5" /> },
    { id: 'users', label: 'Users', icon: <Users className="w-5 h-5" /> },
    { id: 'plans', label: 'Plans', icon: <Package className="w-5 h-5" /> },
    { id: 'subscriptions', label: 'Subscriptions', icon: <CreditCard className="w-5 h-5" /> },
    { id: 'statistics', label: 'Statistics', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'integrations', label: 'Integrations', icon: <Settings className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-background">
      <StudioHeader />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage users, subscriptions, and integration settings</p>
        </div>

        {/* Tabs */}
        <div className="bg-card rounded-lg border border-border mb-6">
          <div className="flex border-b border-border overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-primary border-b-2 border-primary bg-primary/5'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'landing' && <LandingTab />}
            {activeTab === 'users' && <UserManagementTab />}
            {activeTab === 'plans' && <PlansTab />}
            {activeTab === 'subscriptions' && <SubscriptionsTab />}
            {activeTab === 'statistics' && <StatisticsTab />}
            {activeTab === 'integrations' && <IntegrationsTab />}
          </div>
        </div>
      </div>
    </div>
  );
}
