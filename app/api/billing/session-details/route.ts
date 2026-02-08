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

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID required' }, { status: 400 });
    }

    const stripe = await getStripe();
    
    // Retrieve the checkout session
    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['subscription'],
    });

    // Get the user from database to verify ownership
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Verify ownership: Check if userId in metadata matches logged-in user
    // OR check if customer email matches (for compatibility)
    const metadata = checkoutSession.metadata || {};
    const isOwner = 
      metadata.userId === user.id || 
      checkoutSession.customer_email === session.user.email ||
      (checkoutSession.customer as string) === user.stripeCustomerId;

    if (!isOwner) {
      console.error('Session ownership verification failed:', {
        metadataUserId: metadata.userId,
        actualUserId: user.id,
        sessionEmail: checkoutSession.customer_email,
        userEmail: session.user.email,
      });
      return NextResponse.json({ error: 'Unauthorized access to session' }, { status: 403 });
    }
    
    return NextResponse.json({
      customerEmail: checkoutSession.customer_email || session.user.email,
      planName: metadata.planName || 'Unknown Plan',
      monthlyCoins: parseInt(metadata.monthlyCoins || '0'),
      planPrice: parseFloat(metadata.planPrice || '0'),
      status: checkoutSession.status,
    });
  } catch (error: any) {
    console.error('Error fetching session details:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch session details' },
      { status: 500 }
    );
  }
}
