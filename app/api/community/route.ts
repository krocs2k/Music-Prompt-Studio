import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const sharedPrompts = await prisma.sharedPrompt.findMany({
      include: {
        prompt: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 50,
    });

    return NextResponse.json({ sharedPrompts });
  } catch (error) {
    console.error('Get community prompts error:', error);
    return NextResponse.json({ error: 'Failed to get community prompts' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { promptId } = await request.json();

    // Increment view or copy count
    const action = request.nextUrl.searchParams.get('action');
    
    if (action === 'view') {
      await prisma.sharedPrompt.update({
        where: { promptId },
        data: {
          views: {
            increment: 1,
          },
        },
      });
    } else if (action === 'copy') {
      await prisma.sharedPrompt.update({
        where: { promptId },
        data: {
          copies: {
            increment: 1,
          },
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Community action error:', error);
    return NextResponse.json({ error: 'Failed to perform action' }, { status: 500 });
  }
}
