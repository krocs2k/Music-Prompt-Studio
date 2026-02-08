import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

// PUT - Bulk update users
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || !(session.user as any)?.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { userIds, updates } = body;

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json({ error: 'userIds must be a non-empty array' }, { status: 400 });
    }

    if (!updates || typeof updates !== 'object') {
      return NextResponse.json({ error: 'updates object is required' }, { status: 400 });
    }

    // Validate and sanitize updates
    const validUpdates: any = {};
    
    if ('coins' in updates && typeof updates.coins === 'number') {
      validUpdates.coins = updates.coins;
    }
    
    if ('isAdmin' in updates && typeof updates.isAdmin === 'boolean') {
      validUpdates.isAdmin = updates.isAdmin;
    }

    if (Object.keys(validUpdates).length === 0) {
      return NextResponse.json({ error: 'No valid updates provided' }, { status: 400 });
    }

    // Perform bulk update
    const result = await prisma.user.updateMany({
      where: {
        id: { in: userIds },
      },
      data: validUpdates,
    });

    // If coins were updated, log transactions
    if ('coins' in validUpdates) {
      for (const userId of userIds) {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (user) {
          await prisma.transaction.create({
            data: {
              userId,
              type: 'admin_credit',
              amount: validUpdates.coins - user.coins,
              balance: validUpdates.coins,
              description: `Bulk admin coin adjustment by ${(session.user as any).email}`,
            },
          });
        }
      }
    }

    return NextResponse.json({
      message: `Successfully updated ${result.count} user(s)`,
      count: result.count,
    });
  } catch (error) {
    console.error('Bulk user update error:', error);
    return NextResponse.json(
      { error: 'Failed to bulk update users' },
      { status: 500 }
    );
  }
}

// DELETE - Bulk delete users
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || !(session.user as any)?.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { userIds } = body;

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json({ error: 'userIds must be a non-empty array' }, { status: 400 });
    }

    // Prevent admin from deleting themselves
    const currentUserId = (session.user as any).id;
    if (userIds.includes(currentUserId)) {
      return NextResponse.json({ error: 'Cannot delete your own account' }, { status: 400 });
    }

    // Delete related records first (cascade delete)
    await prisma.transaction.deleteMany({
      where: { userId: { in: userIds } },
    });

    await prisma.subscription.deleteMany({
      where: { userId: { in: userIds } },
    });

    await prisma.favorite.deleteMany({
      where: { userId: { in: userIds } },
    });

    await prisma.prompt.deleteMany({
      where: { userId: { in: userIds } },
    });

    await prisma.session.deleteMany({
      where: { userId: { in: userIds } },
    });

    await prisma.account.deleteMany({
      where: { userId: { in: userIds } },
    });

    // Finally delete the users
    const result = await prisma.user.deleteMany({
      where: {
        id: { in: userIds },
      },
    });

    return NextResponse.json({
      message: `Successfully deleted ${result.count} user(s)`,
      count: result.count,
    });
  } catch (error) {
    console.error('Bulk user delete error:', error);
    return NextResponse.json(
      { error: 'Failed to bulk delete users' },
      { status: 500 }
    );
  }
}
