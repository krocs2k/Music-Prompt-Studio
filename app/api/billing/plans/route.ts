import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/billing/plans - Get all active plans for public display
export async function GET() {
  try {
    // Fetch all active plans ordered by displayOrder
    const dbPlans = await prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    });

    // Transform database plans to match the frontend Plan interface
    const plans = dbPlans.map((plan: any) => {
      const coinLabel = plan.billingPeriod === 'One-time' 
        ? `${plan.monthlyCoins} coins (one-time purchase)`
        : plan.billingPeriod === 'Yearly'
        ? `${plan.monthlyCoins} coins per year`
        : `${plan.monthlyCoins} coins per month`;
      
      // Parse custom features from database or use default features
      let features: string[];
      if (plan.features) {
        try {
          features = JSON.parse(plan.features);
        } catch (e) {
          // Fallback to default features if JSON parsing fails
          features = [
            coinLabel,
            'All generation features',
            'Priority support',
            'Email support',
          ];
        }
      } else {
        // Default features if none specified
        features = [
          coinLabel,
          'All generation features',
          'Priority support',
          'Email support',
        ];
      }
      
      return {
        id: plan.id,
        name: plan.name,
        description: plan.description,
        monthlyCoins: plan.monthlyCoins,
        price: plan.price,
        billingPeriod: plan.billingPeriod,
        stripePriceId: plan.stripePriceId || '',
        features,
        popular: plan.isMostPopular,
      };
    });

    return NextResponse.json({ plans });
  } catch (error) {
    console.error('Error fetching plans:', error);
    return NextResponse.json(
      { error: 'Failed to fetch plans' },
      { status: 500 }
    );
  }
}
