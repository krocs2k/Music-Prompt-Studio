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

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user || !user.stripeCustomerId) {
      return NextResponse.json(
        { error: 'No subscription found. Please subscribe to a plan first.' },
        { status: 404 }
      );
    }

    // Verify customer exists in current Stripe mode
    try {
      await stripe.customers.retrieve(user.stripeCustomerId);
    } catch (customerError: any) {
      if (customerError.code === 'resource_missing' || 
          customerError.message?.includes('similar object exists in test mode') || 
          customerError.message?.includes('similar object exists in live mode')) {
        console.warn('[PORTAL] ⚠️ Customer ID from wrong Stripe mode detected:', user.stripeCustomerId);
        
        // Clear the invalid customer ID
        await prisma.user.update({
          where: { id: user.id },
          data: { stripeCustomerId: null },
        });
        
        return NextResponse.json(
          { error: 'Your subscription data needs to be refreshed. Please subscribe again or contact support.' },
          { status: 404 }
        );
      }
      throw customerError;
    }

    // Create portal session
    const origin = req.headers.get('origin') || 'http://localhost:3000';
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${origin}/billing`,
    });

    return NextResponse.json({ url: portalSession.url });
  } catch (error: any) {
    console.error('Error creating portal session:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
