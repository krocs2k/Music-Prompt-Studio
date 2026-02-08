import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { isAdmin: true },
    });

    if (!user?.isAdmin) {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    // Get all users with their subscriptions and transaction counts
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        coins: true,
        isAdmin: true,
        createdAt: true,
        stripeCustomerId: true,
        subscriptions: {
          select: {
            id: true,
            status: true,
            planName: true,
            monthlyCoins: true,
            stripeCurrentPeriodEnd: true,
            cancelAtPeriodEnd: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 1, // Get most recent subscription
        },
        _count: {
          select: {
            prompts: true,
            transactions: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ users });
  } catch (error: any) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
