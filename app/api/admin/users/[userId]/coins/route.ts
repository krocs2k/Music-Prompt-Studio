import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const adminUser = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { isAdmin: true, id: true },
    });

    if (!adminUser?.isAdmin) {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { coins, reason } = await req.json();
    const coinsToAdd = parseInt(coins);

    if (isNaN(coinsToAdd)) {
      return NextResponse.json({ error: 'Invalid coins value' }, { status: 400 });
    }

    // Get target user
    const targetUser = await prisma.user.findUnique({
      where: { id: params.userId },
      select: { coins: true, email: true, name: true },
    });

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update user coins
    const newBalance = targetUser.coins + coinsToAdd;
    const updatedUser = await prisma.user.update({
      where: { id: params.userId },
      data: { coins: newBalance },
    });

    // Record transaction
    await prisma.transaction.create({
      data: {
        userId: params.userId,
        type: 'admin_credit',
        amount: coinsToAdd,
        balance: newBalance,
        description: reason || `Admin adjustment by ${session.user.name || session.user.email}`,
        metadata: JSON.stringify({
          adminId: adminUser.id,
          adminEmail: session.user.email,
          reason,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        coins: updatedUser.coins,
      },
    });
  } catch (error: any) {
    console.error('Error updating user coins:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
