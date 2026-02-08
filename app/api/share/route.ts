import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { promptId } = await request.json();

    // Check if already shared
    const existing = await prisma.sharedPrompt.findUnique({
      where: { promptId },
    });

    if (existing) {
      return NextResponse.json({ message: 'Already shared' });
    }

    const sharedPrompt = await prisma.sharedPrompt.create({
      data: {
        promptId,
      },
    });

    return NextResponse.json({ success: true, sharedPrompt });
  } catch (error) {
    console.error('Share error:', error);
    return NextResponse.json({ error: 'Failed to share prompt' }, { status: 500 });
  }
}
