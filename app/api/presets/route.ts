import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const presets = await prisma.preset.findMany({
      orderBy: {
        name: 'asc',
      },
    });

    return NextResponse.json({ presets });
  } catch (error) {
    console.error('Get presets error:', error);
    return NextResponse.json({ error: 'Failed to get presets' }, { status: 500 });
  }
}
