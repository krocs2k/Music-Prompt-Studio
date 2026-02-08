import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET - Fetch subscriptions with filtering
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || !(session.user as any)?.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status'); // Filter by status
    const showArchived = searchParams.get('showArchived') === 'true'; // Show archived subscriptions
    const search = searchParams.get('search'); // Search by email or name

    // Build where clause
    const where: any = {};
    
    // Hide archived by default
    if (!showArchived) {
      where.archived = false;
    }
    
    // Filter by status if provided
    if (status && status !== 'all') {
      where.status = status;
    }
    
    // Search filter
    if (search) {
      where.user = {
        OR: [
          { email: { contains: search, mode: 'insensitive' } },
          { name: { contains: search, mode: 'insensitive' } },
        ],
      };
    }

    const subscriptions = await prisma.subscription.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            coins: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ subscriptions });
  } catch (error) {
    console.error('Failed to fetch subscriptions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscriptions' },
      { status: 500 }
    );
  }
}

// PATCH - Archive/unarchive subscriptions
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || !(session.user as any)?.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { subscriptionIds, archived } = body;

    if (!Array.isArray(subscriptionIds) || subscriptionIds.length === 0) {
      return NextResponse.json(
        { error: 'subscriptionIds array is required' },
        { status: 400 }
      );
    }

    if (typeof archived !== 'boolean') {
      return NextResponse.json(
        { error: 'archived boolean is required' },
        { status: 400 }
      );
    }

    // Update multiple subscriptions
    await prisma.subscription.updateMany({
      where: {
        id: {
          in: subscriptionIds,
        },
      },
      data: {
        archived,
      },
    });

    return NextResponse.json({ 
      success: true, 
      message: `${subscriptionIds.length} subscription(s) ${archived ? 'archived' : 'unarchived'}` 
    });
  } catch (error) {
    console.error('Failed to archive subscriptions:', error);
    return NextResponse.json(
      { error: 'Failed to archive subscriptions' },
      { status: 500 }
    );
  }
}
