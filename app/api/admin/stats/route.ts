import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || !(session.user as any)?.isAdmin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Calculate date 4 weeks ago
    const fourWeeksAgo = new Date();
    fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);

    // Fetch all generation stats from the last 4 weeks
    const stats = await prisma.generationStats.findMany({
      where: {
        createdAt: {
          gte: fourWeeksAgo,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Calculate weekly breakdowns
    const weeks = [
      { start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), label: 'Last 7 days' },
      { start: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), label: '8-14 days ago' },
      { start: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), label: '15-21 days ago' },
      { start: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000), label: '22-28 days ago' },
    ];

    const weeklyStats = weeks.map((week, index) => {
      const endDate = index === 0 ? new Date() : weeks[index - 1].start;
      
      const weekStats = stats.filter(
        (s) => s.createdAt >= week.start && s.createdAt < endDate
      );

      const totalCost = weekStats.reduce((sum, s) => sum + s.totalCost, 0);
      const totalRequests = weekStats.length;
      const promptGens = weekStats.filter((s) => s.requestType === 'prompt_generation').length;
      const lyricsGens = weekStats.filter((s) => s.requestType === 'lyrics_generation').length;
      const totalTokens = weekStats.reduce((sum, s) => sum + s.totalTokens, 0);
      const avgCost = totalRequests > 0 ? totalCost / totalRequests : 0;
      const maxCost = totalRequests > 0 ? Math.max(...weekStats.map((s) => s.totalCost)) : 0;

      return {
        period: week.label,
        totalCost,
        totalRequests,
        promptGenerations: promptGens,
        lyricsGenerations: lyricsGens,
        totalTokens,
        averageCost: avgCost,
        maxCost,
      };
    });

    // Calculate overall statistics
    const totalCost = stats.reduce((sum, s) => sum + s.totalCost, 0);
    const totalRequests = stats.length;
    const promptGenerations = stats.filter((s) => s.requestType === 'prompt_generation').length;
    const lyricsGenerations = stats.filter((s) => s.requestType === 'lyrics_generation').length;
    const totalInputTokens = stats.reduce((sum, s) => sum + s.inputTokens, 0);
    const totalOutputTokens = stats.reduce((sum, s) => sum + s.outputTokens, 0);
    const totalTokens = stats.reduce((sum, s) => sum + s.totalTokens, 0);
    const averageCost = totalRequests > 0 ? totalCost / totalRequests : 0;
    const maxCost = totalRequests > 0 ? Math.max(...stats.map((s) => s.totalCost)) : 0;
    const minCost = totalRequests > 0 ? Math.min(...stats.map((s) => s.totalCost)) : 0;
    const averageDuration = stats.length > 0 
      ? stats.reduce((sum, s) => sum + (s.durationMs || 0), 0) / stats.filter(s => s.durationMs).length 
      : 0;

    // Model-specific breakdown
    const modelBreakdown = [
      {
        model: 'gpt-5-mini',
        requests: stats.filter((s) => s.model === 'gpt-5-mini').length,
        totalCost: stats.filter((s) => s.model === 'gpt-5-mini').reduce((sum, s) => sum + s.totalCost, 0),
        totalTokens: stats.filter((s) => s.model === 'gpt-5-mini').reduce((sum, s) => sum + s.totalTokens, 0),
      },
      {
        model: 'gemini-3-flash-preview',
        requests: stats.filter((s) => s.model === 'gemini-3-flash-preview').length,
        totalCost: stats.filter((s) => s.model === 'gemini-3-flash-preview').reduce((sum, s) => sum + s.totalCost, 0),
        totalTokens: stats.filter((s) => s.model === 'gemini-3-flash-preview').reduce((sum, s) => sum + s.totalTokens, 0),
      },
    ];

    // Request type breakdown
    const requestTypeBreakdown = [
      {
        type: 'prompt_generation',
        count: promptGenerations,
        totalCost: stats.filter((s) => s.requestType === 'prompt_generation').reduce((sum, s) => sum + s.totalCost, 0),
        averageCost: promptGenerations > 0 
          ? stats.filter((s) => s.requestType === 'prompt_generation').reduce((sum, s) => sum + s.totalCost, 0) / promptGenerations 
          : 0,
      },
      {
        type: 'lyrics_generation',
        count: lyricsGenerations,
        totalCost: stats.filter((s) => s.requestType === 'lyrics_generation').reduce((sum, s) => sum + s.totalCost, 0),
        averageCost: lyricsGenerations > 0 
          ? stats.filter((s) => s.requestType === 'lyrics_generation').reduce((sum, s) => sum + s.totalCost, 0) / lyricsGenerations 
          : 0,
      },
    ];

    return NextResponse.json({
      overview: {
        totalCost,
        totalRequests,
        promptGenerations,
        lyricsGenerations,
        totalInputTokens,
        totalOutputTokens,
        totalTokens,
        averageCost,
        maxCost,
        minCost,
        averageDuration,
      },
      weeklyStats,
      modelBreakdown,
      requestTypeBreakdown,
      period: {
        start: fourWeeksAgo,
        end: new Date(),
      },
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
}
