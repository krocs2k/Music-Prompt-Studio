import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getStripeCredentials } from '@/lib/integration-utils';
import Stripe from 'stripe';

/**
 * Creates a Stripe client with fresh credentials from the database.
 * This ensures that any configuration changes made in the Admin Panel
 * are immediately reflected without requiring a server restart.
 * 
 * @returns Configured Stripe client instance
 */
async function getStripe() {
  const credentials = await getStripeCredentials();
  return new Stripe(credentials.secretKey, {
    apiVersion: '2024-12-18.acacia',
  });
}

export async function POST(req: NextRequest) {
  try {
    const stripe = await getStripe();
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { planId } = await req.json();
    
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // 🔄 FETCH PLAN FROM DATABASE: Ensures plan updates are reflected immediately
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // This query fetches fresh plan data including the latest Stripe Price ID.
    // When admins update plan details (price, coins, Stripe Price ID) in the
    // Admin Panel, those changes take effect immediately on the next checkout.
    // No server restart required!
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    const plan = await prisma.plan.findUnique({
      where: { id: planId },
    });
    
    if (!plan || !plan.stripePriceId || !plan.isActive) {
      return NextResponse.json({ error: 'Invalid or inactive plan' }, { status: 400 });
    }

    // Get user from database with existing subscriptions
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        subscriptions: {
          where: {
            status: {
              in: ['active', 'trialing'],
            },
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // 🔄 GET OR CREATE STRIPE CUSTOMER (with test/live mode handling)
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    let stripeCustomerId = user.stripeCustomerId;
    
    // If we have a stored customer ID, verify it's valid in the current Stripe mode
    if (stripeCustomerId) {
      try {
        // Try to retrieve the customer to verify it exists in current mode
        await stripe.customers.retrieve(stripeCustomerId);
        console.log('[CHECKOUT] ✅ Existing Stripe customer verified:', stripeCustomerId);
      } catch (error: any) {
        // If customer doesn't exist in current mode (test/live mismatch), clear it
        if (error.code === 'resource_missing' || error.message?.includes('similar object exists in test mode') || error.message?.includes('similar object exists in live mode')) {
          console.warn('[CHECKOUT] ⚠️ Customer ID from wrong Stripe mode detected. Clearing and will create new customer.');
          stripeCustomerId = null;
          
          // Clear the invalid customer ID from database
          await prisma.user.update({
            where: { id: user.id },
            data: { stripeCustomerId: null },
          });
        } else {
          // Some other error occurred
          throw error;
        }
      }
    }
    
    // Create new customer if needed
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email!,
        name: user.name || undefined,
        metadata: {
          userId: user.id,
        },
      });
      stripeCustomerId = customer.id;
      
      console.log('[CHECKOUT] ✅ Created new Stripe customer:', stripeCustomerId);
      
      // Update user with new Stripe customer ID
      await prisma.user.update({
        where: { id: user.id },
        data: { stripeCustomerId },
      });
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // 🔥 CRITICAL: Cancel existing active subscriptions to prevent double billing
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    if (user.subscriptions.length > 0) {
      console.log('[CHECKOUT] User has existing subscriptions. Canceling them...');
      
      for (const subscription of user.subscriptions) {
        try {
          // Cancel the subscription in Stripe immediately (no proration)
          await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);
          
          // Update the subscription status in our database
          await prisma.subscription.update({
            where: { id: subscription.id },
            data: {
              status: 'canceled',
              canceledAt: new Date(),
              cancelAtPeriodEnd: false,
            },
          });
          
          console.log('[CHECKOUT] ✅ Canceled subscription:', subscription.stripeSubscriptionId);
        } catch (cancelError: any) {
          console.error('[CHECKOUT] Failed to cancel subscription:', subscription.stripeSubscriptionId, cancelError.message);
          // Continue with checkout even if cancellation fails (Stripe webhook will handle it)
        }
      }
    }

    // Create checkout session for new subscription
    const origin = req.headers.get('origin') || 'http://localhost:3000';
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      line_items: [
        {
          price: plan.stripePriceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${origin}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pricing`,
      metadata: {
        userId: user.id,
        planId: plan.id,
        planName: plan.name,
        monthlyCoins: plan.monthlyCoins.toString(),
        planPrice: plan.price.toString(),
      },
      subscription_data: {
        metadata: {
          userId: user.id,
          planId: plan.id,
          planName: plan.name,
          monthlyCoins: plan.monthlyCoins.toString(),
          planPrice: plan.price.toString(),
        },
      },
    });

    console.log('[CHECKOUT] ✅ Created new checkout session for plan:', plan.name);
    return NextResponse.json({ url: checkoutSession.url });
  } catch (error: any) {
    console.error('[CHECKOUT] Error creating checkout session:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
