'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Check, Coins, Loader2, Crown, Settings } from 'lucide-react';
import { toast } from 'sonner';
import StudioHeader from '@/components/studio-header';

interface Plan {
  id: string;
  name: string;
  description: string;
  monthlyCoins: number;
  price: number;
  billingPeriod: string;
  stripePriceId: string;
  features: string[];
  popular?: boolean;
}

export default function PricingPage() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscribingTo, setSubscribingTo] = useState<string | null>(null);
  const [currentSubscription, setCurrentSubscription] = useState<any>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    fetchPlans();
    fetchCurrentSubscription();
  }, [status]);

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/billing/plans');
      if (response.ok) {
        const data = await response.json();
        setPlans(data.plans);
      }
    } catch (error) {
      console.error('Error fetching plans:', error);
      toast.error('Failed to load plans');
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentSubscription = async () => {
    try {
      const response = await fetch('/api/user/coins');
      if (response.ok) {
        const data = await response.json();
        setCurrentSubscription(data.subscription);
      }
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  const handleSubscribe = async (planId: string) => {
    setSubscribingTo(planId);

    try {
      const response = await fetch('/api/billing/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create checkout session');
      }

      const data = await response.json();
      window.location.href = data.url; // Redirect to Stripe Checkout
    } catch (error: any) {
      console.error('Error subscribing:', error);
      toast.error(error.message || 'Failed to start checkout');
      setSubscribingTo(null);
    }
  };

  const handleManageSubscription = async () => {
    try {
      const response = await fetch('/api/billing/portal', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to open billing portal');
      }

      const data = await response.json();
      window.location.href = data.url; // Redirect to Stripe Customer Portal
    } catch (error: any) {
      console.error('Error opening portal:', error);
      toast.error('Failed to open billing portal');
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-background">
        <StudioHeader />
        <div className="flex items-center justify-center h-[calc(100vh-80px)]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <StudioHeader />
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Choose Your Plan
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get monthly coins to power your music prompt generations. All plans include
            access to all features.
          </p>
        </div>

        {currentSubscription && (
          <div className="mb-8 p-4 bg-card border border-border rounded-lg flex items-center justify-between max-w-2xl mx-auto">
            <div className="flex items-center gap-3">
              <Crown className="w-5 h-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Current Plan: {currentSubscription.planName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {currentSubscription.monthlyCoins} coins per month
                </p>
              </div>
            </div>
            <button
              onClick={handleManageSubscription}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-border hover:bg-secondary transition-colors"
            >
              <Settings className="w-4 h-4" />
              Manage Subscription
            </button>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-xl p-8 ${
                plan.popular
                  ? 'border-2 border-primary shadow-lg bg-card'
                  : 'border border-border bg-card'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  {plan.name}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {plan.description}
                </p>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Coins className="w-5 h-5 text-primary" />
                  <span className="text-3xl font-bold text-foreground">
                    {plan.monthlyCoins}
                  </span>
                  <span className="text-muted-foreground">
                    {plan.billingPeriod === 'One-time' ? 'coins' : 
                     plan.billingPeriod === 'Yearly' ? 'coins/year' : 'coins/month'}
                  </span>
                </div>
                <div className="text-2xl font-bold text-foreground">
                  ${plan.price}
                  <span className="text-base font-normal text-muted-foreground">
                    {plan.billingPeriod === 'Monthly' ? '/month' :
                     plan.billingPeriod === 'Yearly' ? '/year' : ''}
                  </span>
                </div>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSubscribe(plan.id)}
                disabled={subscribingTo !== null}
                className={`w-full py-3 rounded-lg font-medium transition-colors ${
                  plan.popular
                    ? 'bg-primary hover:bg-primary/90 text-primary-foreground'
                    : 'bg-secondary hover:bg-secondary/80 text-foreground border border-border'
                } disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
              >
                {subscribingTo === plan.id ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  plan.billingPeriod === 'One-time' ? 'Purchase Now' : 'Subscribe Now'
                )}
              </button>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Monthly and Yearly plans auto-renew. Cancel anytime from your billing portal.
          </p>
        </div>
      </div>
    </div>
  );
}
