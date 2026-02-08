import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/landing - Get landing page content
export async function GET() {
  try {
    // Try to get existing landing page
    let landingPage = await prisma.landingPage.findFirst();
    
    // If no landing page exists, create one with defaults
    if (!landingPage) {
      landingPage = await prisma.landingPage.create({
        data: {}, // Uses defaults from schema
      });
    }

    return NextResponse.json({ landingPage });
  } catch (error) {
    console.error('Failed to fetch landing page:', error);
    return NextResponse.json(
      { error: 'Failed to fetch landing page' },
      { status: 500 }
    );
  }
}

// PATCH /api/landing - Update landing page content (Admin only)
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || !(session.user as any)?.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    
    // Get or create landing page
    let landingPage = await prisma.landingPage.findFirst();
    
    if (!landingPage) {
      landingPage = await prisma.landingPage.create({
        data: body,
      });
    } else {
      landingPage = await prisma.landingPage.update({
        where: { id: landingPage.id },
        data: body,
      });
    }

    return NextResponse.json({ landingPage, message: 'Landing page updated successfully' });
  } catch (error) {
    console.error('Failed to update landing page:', error);
    return NextResponse.json(
      { error: 'Failed to update landing page' },
      { status: 500 }
    );
  }
}
