// Subscription plans configuration
export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  monthlyCoins: number;
  price: number; // in dollars
  stripePriceId: string; // Will be set via environment variables
  features: string[];
  popular?: boolean;
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    description: 'Perfect for trying out the studio',
    monthlyCoins: 50,
    price: 9.99,
    stripePriceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_STARTER || '',
    features: [
      '50 generations per month',
      'Access to all features',
      'Community sharing',
      'Basic support',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'For serious music creators',
    monthlyCoins: 200,
    price: 29.99,
    stripePriceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_PRO || '',
    features: [
      '200 generations per month',
      'Access to all features',
      'Priority support',
      'Advanced presets',
      'Export to multiple formats',
    ],
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Unlimited creativity',
    monthlyCoins: 1000,
    price: 99.99,
    stripePriceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ENTERPRISE || '',
    features: [
      '1000 generations per month',
      'Access to all features',
      'Priority support',
      'Custom presets',
      'API access',
      'Team collaboration',
    ],
  },
];

export function getPlanByPriceId(priceId: string): SubscriptionPlan | undefined {
  return SUBSCRIPTION_PLANS.find(plan => plan.stripePriceId === priceId);
}

export function getPlanById(id: string): SubscriptionPlan | undefined {
  return SUBSCRIPTION_PLANS.find(plan => plan.id === id);
}
