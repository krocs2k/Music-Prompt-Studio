import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET /api/admin/plans - List all plans
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { isAdmin: true },
    });

    if (!user?.isAdmin) {
      return NextResponse.json({ error: 'Forbidden - Admin access required' }, { status: 403 });
    }

    // Fetch all plans ordered by displayOrder
    const plans = await prisma.plan.findMany({
      orderBy: { displayOrder: 'asc' },
    });

    return NextResponse.json({ plans });
  } catch (error) {
    console.error('Error fetching plans:', error);
    return NextResponse.json(
      { error: 'Failed to fetch plans' },
      { status: 500 }
    );
  }
}

// POST /api/admin/plans - Create a new plan
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { isAdmin: true },
    });

    if (!user?.isAdmin) {
      return NextResponse.json({ error: 'Forbidden - Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const { name, description, price, monthlyCoins, billingPeriod, stripePriceId, isActive, displayOrder, isMostPopular } = body;

    // Validate required fields
    if (!name || !description || price === undefined || !monthlyCoins) {
      return NextResponse.json(
        { error: 'Missing required fields: name, description, price, monthlyCoins' },
        { status: 400 }
      );
    }

    // Create the plan
    const plan = await prisma.plan.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        monthlyCoins: parseInt(monthlyCoins),
        billingPeriod: billingPeriod || 'Monthly',
        stripePriceId: stripePriceId || null,
        isActive: isActive !== undefined ? isActive : true,
        displayOrder: displayOrder !== undefined ? parseInt(displayOrder) : 0,
        isMostPopular: isMostPopular !== undefined ? isMostPopular : false,
      },
    });

    return NextResponse.json({ plan }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating plan:', error);
    
    // Handle unique constraint violations
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'A plan with this name or Stripe Price ID already exists' },
        { status: 409 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to create plan' },
      { status: 500 }
    );
  }
}
