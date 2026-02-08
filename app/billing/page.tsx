'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { CreditCard, Calendar, DollarSign, Loader2, AlertCircle, CheckCircle2, XCircle, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import Link from 'next/link';

interface Subscription {
  id: string;
  status: string;
  planName: string;
  monthlyCoins: number;
  stripePriceId: string;
  stripeCurrentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
}

interface UserData {
  coins: number;
  subscriptions: Subscription[];
}

export default function BillingPage() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      fetchBillingData();
    }
  }, [status, router]);

  const fetchBillingData = async () => {
    try {
      const response = await fetch('/api/user/account');
      if (response.ok) {
        const data = await response.json();
        setUserData({
          coins: data.user.coins,
          subscriptions: data.user.subscriptions || [],
        });
      } else {
        toast.error('Failed to load billing information');
      }
    } catch (error) {
      console.error('Failed to fetch billing data:', error);
      toast.error('Failed to load billing information');
    } finally {
      setLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    setRedirecting(true);
    try {
      const response = await fetch('/api/billing/portal', {
        method: 'POST',
      });

      if (response.ok) {
        const data = await response.json();
        window.location.href = data.url;
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to open billing portal');
        setRedirecting(false);
      }
    } catch (error) {
      console.error('Failed to open billing portal:', error);
      toast.error('Failed to open billing portal');
      setRedirecting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: 'default' | 'destructive' | 'secondary' | 'outline' }> = {
      active: { label: 'Active', variant: 'default' },
      canceled: { label: 'Canceled', variant: 'destructive' },
      past_due: { label: 'Past Due', variant: 'destructive' },
      incomplete: { label: 'Incomplete', variant: 'secondary' },
      trialing: { label: 'Trial', variant: 'outline' },
    };

    const config = statusConfig[status] || { label: status, variant: 'secondary' };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const activeSubscription = userData?.subscriptions.find(sub => sub.status === 'active');

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Billing & Subscriptions</h1>
          <p className="text-muted-foreground">
            Manage your subscription and billing information
          </p>
        </div>

        {/* Current Balance Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Current Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{userData?.coins || 0} coins</div>
            <p className="text-sm text-muted-foreground mt-2">
              Use coins to generate music prompts in the Studio
            </p>
          </CardContent>
          <CardFooter>
            <Link href="/studio">
              <Button variant="outline">Go to Studio</Button>
            </Link>
          </CardFooter>
        </Card>

        {/* Active Subscription Card */}
        {activeSubscription ? (
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  Active Subscription
                </CardTitle>
                {getStatusBadge(activeSubscription.status)}
              </div>
              <CardDescription>
                Your current subscription plan
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Plan</p>
                  <p className="font-semibold">{activeSubscription.planName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Monthly Coins</p>
                  <p className="font-semibold">{activeSubscription.monthlyCoins} coins</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Next Billing Date</p>
                  <p className="font-semibold">{formatDate(activeSubscription.stripeCurrentPeriodEnd)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="font-semibold">
                    {activeSubscription.cancelAtPeriodEnd ? 'Cancels on renewal' : 'Auto-renewing'}
                  </p>
                </div>
              </div>

              {activeSubscription.cancelAtPeriodEnd && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
                    <div>
                      <p className="font-semibold text-yellow-800 dark:text-yellow-200">Subscription Ending</p>
                      <p className="text-sm text-yellow-700 dark:text-yellow-300">
                        Your subscription will end on {formatDate(activeSubscription.stripeCurrentPeriodEnd)}.
                        You can reactivate it anytime before then.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex gap-3">
              <Button 
                onClick={handleManageSubscription}
                disabled={redirecting}
                className="flex-1"
              >
                {redirecting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Opening...
                  </>
                ) : (
                  <>
                    <Settings className="mr-2 h-4 w-4" />
                    Manage Subscription
                  </>
                )}
              </Button>
              <Link href="/pricing" className="flex-1">
                <Button variant="outline" className="w-full">
                  Change Plan
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ) : (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <XCircle className="h-5 w-5 text-muted-foreground" />
                No Active Subscription
              </CardTitle>
              <CardDescription>
                Subscribe to a plan to get monthly coins and access all features
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Choose a subscription plan that fits your needs and start creating amazing music prompts.
              </p>
            </CardContent>
            <CardFooter>
              <Link href="/pricing" className="w-full">
                <Button className="w-full">
                  <DollarSign className="mr-2 h-4 w-4" />
                  View Plans
                </Button>
              </Link>
            </CardFooter>
          </Card>
        )}

        {/* All Subscriptions History */}
        {userData?.subscriptions && userData.subscriptions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Subscription History
              </CardTitle>
              <CardDescription>
                All your past and current subscriptions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userData.subscriptions.map((subscription, index) => (
                  <div key={subscription.id}>
                    {index > 0 && <Separator className="my-4" />}
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="font-semibold">{subscription.planName}</p>
                        <p className="text-sm text-muted-foreground">
                          Started {formatDate(subscription.createdAt)}
                        </p>
                        {subscription.status === 'active' && (
                          <p className="text-sm text-muted-foreground">
                            Next billing: {formatDate(subscription.stripeCurrentPeriodEnd)}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        {getStatusBadge(subscription.status)}
                        <p className="text-sm text-muted-foreground mt-1">
                          {subscription.monthlyCoins} coins/month
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Help Section */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Need Help?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">
              • Questions about billing? Use the "Manage Subscription" button to access the Stripe portal
            </p>
            <p className="text-sm text-muted-foreground">
              • Want to change your plan? Click "Change Plan" to view available options
            </p>
            <p className="text-sm text-muted-foreground">
              • Coins refresh automatically on your billing date
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
