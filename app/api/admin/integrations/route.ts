import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { maskAndTruncate } from '@/lib/integration-utils';

export const dynamic = 'force-dynamic';

// GET - Fetch all integration settings (masked)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || !(session.user as any)?.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const integrations = await prisma.integrationSettings.findMany({
      orderBy: { key: 'asc' },
    });

    // Mask sensitive information
    const maskedIntegrations = integrations.map(integration => {
      const settings = JSON.parse(integration.settings);
      const masked: Record<string, any> = {};

      // Mask each field
      Object.keys(settings).forEach(key => {
        if (typeof settings[key] === 'string' && settings[key]) {
          masked[key] = maskAndTruncate(settings[key], 4, 50);
        } else {
          masked[key] = settings[key];
        }
      });

      return {
        id: integration.id,
        key: integration.key,
        settings: masked,
        updatedBy: integration.updatedBy,
        createdAt: integration.createdAt,
        updatedAt: integration.updatedAt,
      };
    });

    return NextResponse.json({ integrations: maskedIntegrations });
  } catch (error) {
    console.error('Failed to fetch integrations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch integrations' },
      { status: 500 }
    );
  }
}
