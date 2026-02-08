import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import Stripe from 'stripe';
import { prisma } from '@/lib/db';
import { getStripeCredentials } from '@/lib/integration-utils';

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

// Disable body parsing for webhooks
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const credentials = await getStripeCredentials();
    const stripe = await getStripe();
    const webhookSecret = credentials.webhookSecret;
    
    if (!webhookSecret) {
      console.error('STRIPE_WEBHOOK_SECRET is not configured in database');
      return NextResponse.json(
        { error: 'Webhook secret not configured' },
        { status: 500 }
      );
    }
  
    const body = await req.text();
    const signature = headers().get('stripe-signature');

    if (!signature) {
      return NextResponse.json(
        { error: 'No signature provided' },
        { status: 400 }
      );
    }

    let event: Stripe.Event;

    try {
      // Verify webhook signature
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return NextResponse.json(
        { error: `Webhook Error: ${err.message}` },
        { status: 400 }
      );
    }

    console.log('[WEBHOOK] ======================================');
    console.log('[WEBHOOK] Received event:', event.type);
    console.log('[WEBHOOK] Event ID:', event.id);
    console.log('[WEBHOOK] ======================================');

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log('[WEBHOOK] Processing checkout.session.completed');
        console.log('[WEBHOOK] Session ID:', session.id);
        console.log('[WEBHOOK] Customer:', session.customer);
        console.log('[WEBHOOK] Subscription:', session.subscription);
        await handleCheckoutSessionCompleted(session);
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log('[WEBHOOK] Processing', event.type);
        console.log('[WEBHOOK] Subscription ID:', subscription.id);
        console.log('[WEBHOOK] Status:', subscription.status);
        console.log('[WEBHOOK] Metadata:', subscription.metadata);
        await handleSubscriptionUpdate(subscription);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log('[WEBHOOK] Processing subscription.deleted');
        await handleSubscriptionDeleted(subscription);
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        console.log('[WEBHOOK] Processing invoice.payment_succeeded');
        await handleInvoicePaymentSucceeded(invoice);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        console.error('[WEBHOOK] Invoice payment failed:', invoice.id);
        // You could send an email notification here
        break;
      }

      default:
        console.log('[WEBHOOK] Unhandled event type:', event.type);
    }

    console.log('[WEBHOOK] ✅ Event processed successfully');
    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

async function handleCheckoutSessionCompleted(
  session: Stripe.Checkout.Session
) {
  const userId = session.metadata?.userId;
  const subscriptionId = session.subscription as string;

  if (!userId || !subscriptionId) {
    console.error('Missing userId or subscriptionId in checkout session');
    return;
  }

  console.log(`Checkout completed for user ${userId}`);

  // The subscription will be handled by the subscription.created event
}

async function handleSubscriptionUpdate(subscription: Stripe.Subscription) {
  const userId = subscription.metadata.userId;
  const planId = subscription.metadata.planId;
  const planName = subscription.metadata.planName;
  const monthlyCoins = parseInt(subscription.metadata.monthlyCoins || '0');

  if (!userId) {
    console.error('[WEBHOOK] Missing userId in subscription metadata:', subscription.id);
    return;
  }

  const priceId = subscription.items.data[0]?.price.id;
  
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 🔄 FETCH PLAN FROM DATABASE: Ensures plan updates are reflected immediately
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  let plan = null;
  
  // Try to fetch by planId first (most reliable)
  if (planId) {
    plan = await prisma.plan.findUnique({
      where: { id: planId },
    });
    console.log('[WEBHOOK] Fetched plan by planId:', plan?.name);
  }
  
  // Fallback: Try to fetch by stripePriceId
  if (!plan && priceId) {
    plan = await prisma.plan.findFirst({
      where: { stripePriceId: priceId },
    });
    console.log('[WEBHOOK] Fetched plan by stripePriceId:', plan?.name);
  }

  console.log('[WEBHOOK] Updating subscription for user:', {
    userId,
    subscriptionId: subscription.id,
    status: subscription.status,
    priceId,
    planFromDB: plan?.name || 'Not found in DB',
    planFromMetadata: planName,
    usingMetadataFallback: !plan,
  });

  // Check if this is a new subscription or renewal
  const existingSubscription = await prisma.subscription.findUnique({
    where: { stripeSubscriptionId: subscription.id },
  });

  const isNewSubscription = !existingSubscription;

  // Upsert subscription
  await prisma.subscription.upsert({
    where: { stripeSubscriptionId: subscription.id },
    create: {
      userId,
      stripeSubscriptionId: subscription.id,
      stripePriceId: priceId,
      stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
      status: subscription.status,
      planName: plan?.name || planName || 'Unknown',
      monthlyCoins: plan?.monthlyCoins || monthlyCoins || 0,
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
      canceledAt: subscription.canceled_at
        ? new Date(subscription.canceled_at * 1000)
        : null,
    },
    update: {
      stripePriceId: priceId,
      stripeCurrentPeriodEnd: new Date(subscription.current_period_end * 1000),
      status: subscription.status,
      planName: plan?.name || planName || 'Unknown',
      monthlyCoins: plan?.monthlyCoins || monthlyCoins || 0,
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
      canceledAt: subscription.canceled_at
        ? new Date(subscription.canceled_at * 1000)
        : null,
    },
  });

  console.log('[WEBHOOK] Subscription upserted successfully');

  // Grant coins for active subscriptions (both new and renewals)
  if (subscription.status === 'active') {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      console.error('[WEBHOOK] User not found:', userId);
      return;
    }

    const coinsToGrant = plan?.monthlyCoins || monthlyCoins || 0;
    
    if (coinsToGrant <= 0) {
      console.warn('[WEBHOOK] No coins to grant. CoinsToGrant:', coinsToGrant);
      return;
    }

    console.log('[WEBHOOK] Current user balance:', user.coins);
    console.log('[WEBHOOK] Granting coins:', coinsToGrant);
    
    // Grant monthly coins
    const newBalance = user.coins + coinsToGrant;
    await prisma.user.update({
      where: { id: userId },
      data: { coins: newBalance },
    });

    // Record transaction
    const transactionType = isNewSubscription ? 'subscription_purchase' : 'subscription_renewal';
    await prisma.transaction.create({
      data: {
        userId,
        type: transactionType,
        amount: coinsToGrant,
        balance: newBalance,
        description: `${isNewSubscription ? 'Initial' : 'Monthly'} coins from ${plan?.name || planName} subscription`,
        metadata: JSON.stringify({
          subscriptionId: subscription.id,
          priceId,
          isNewSubscription,
        }),
      },
    });

    console.log('[WEBHOOK] ✅ Successfully granted', coinsToGrant, 'coins to user', userId);
    console.log('[WEBHOOK] New balance:', newBalance);
  } else {
    console.log('[WEBHOOK] Subscription not active, skipping coin grant. Status:', subscription.status);
  }
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  console.log(`Subscription deleted: ${subscription.id}`);

  await prisma.subscription.update({
    where: { stripeSubscriptionId: subscription.id },
    data: {
      status: 'canceled',
      canceledAt: new Date(),
    },
  });
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  const subscriptionId = invoice.subscription as string;
  
  if (!subscriptionId) {
    return; // Not a subscription invoice
  }

  console.log(`Invoice payment succeeded for subscription: ${subscriptionId}`);
  
  // The subscription update event will handle coin grants
}
