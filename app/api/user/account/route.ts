import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';

export const dynamic = 'force-dynamic';

// GET - Get current user account details
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: (session.user as any).id },
      include: {
        subscriptions: {
          where: { status: 'active' },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
        accounts: {
          select: {
            provider: true,
          },
        },
        _count: {
          select: {
            prompts: true,
            favorites: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Remove password from response
    const { password, ...userWithoutPassword } = user;

    return NextResponse.json({ user: userWithoutPassword });
  } catch (error) {
    console.error('Failed to fetch user account:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user account' },
      { status: 500 }
    );
  }
}

// PUT - Update current user account
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { name, email, currentPassword, newPassword } = body;

    const userId = (session.user as any).id;
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const updates: any = {};
    
    // Update name if provided
    if (name !== undefined && name !== user.name) {
      updates.name = name;
    }

    // Update email if provided and different
    if (email !== undefined && email !== user.email) {
      // Check if email is already taken
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser && existingUser.id !== userId) {
        return NextResponse.json({ error: 'Email already in use' }, { status: 400 });
      }
      updates.email = email;
    }

    // Update password if provided
    if (newPassword) {
      // For email/password users, verify current password
      if (user.password) {
        if (!currentPassword) {
          return NextResponse.json({ error: 'Current password required' }, { status: 400 });
        }
        
        const isCorrectPassword = await bcrypt.compare(currentPassword, user.password);
        if (!isCorrectPassword) {
          return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 });
        }
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      updates.password = hashedPassword;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ message: 'No changes to update' });
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updates,
    });

    // Remove password from response
    const { password, ...userWithoutPassword } = updatedUser;

    return NextResponse.json({ 
      user: userWithoutPassword,
      message: 'Account updated successfully',
    });
  } catch (error) {
    console.error('Failed to update user account:', error);
    return NextResponse.json(
      { error: 'Failed to update user account' },
      { status: 500 }
    );
  }
}
