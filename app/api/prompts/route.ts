import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any)?.id;

    const prompts = await prisma.prompt.findMany({
      where: { userId },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        favorites: {
          where: { userId },
        },
      },
    });

    return NextResponse.json({ prompts });
  } catch (error) {
    console.error('Get prompts error:', error);
    return NextResponse.json({ error: 'Failed to get prompts' }, { status: 500 });
  }
}
