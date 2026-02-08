'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, DollarSign, Zap, Activity, Clock, BarChart3 } from 'lucide-react';
import { formatCost } from '@/lib/api-pricing';

interface StatsOverview {
  totalCost: number;
  totalRequests: number;
  promptGenerations: number;
  lyricsGenerations: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalTokens: number;
  averageCost: number;
  maxCost: number;
  minCost: number;
  averageDuration: number;
}

interface WeeklyStats {
  period: string;
  totalCost: number;
  totalRequests: number;
  promptGenerations: number;
  lyricsGenerations: number;
  totalTokens: number;
  averageCost: number;
  maxCost: number;
}

interface ModelBreakdown {
  model: string;
  requests: number;
  totalCost: number;
  totalTokens: number;
}

interface RequestTypeBreakdown {
  type: string;
  count: number;
  totalCost: number;
  averageCost: number;
}

interface StatisticsData {
  overview: StatsOverview;
  weeklyStats: WeeklyStats[];
  modelBreakdown: ModelBreakdown[];
  requestTypeBreakdown: RequestTypeBreakdown[];
  period: {
    start: string;
    end: string;
  };
}

export default function StatisticsTab() {
  const [stats, setStats] = useState<StatisticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStatistics();
  }, []);

  async function fetchStatistics() {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/admin/stats');
      
      if (!response.ok) {
        throw new Error('Failed to fetch statistics');
      }
      
      const data = await response.json();
      setStats(data);
    } catch (err) {
      console.error('Error fetching statistics:', err);
      setError(err instanceof Error ? err.message : 'Failed to load statistics');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-3">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">Loading statistics...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex items-center justify-center py-12">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-red-500 mb-4">{error || 'No statistics available'}</p>
            <button
              onClick={fetchStatistics}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Retry
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Generation Statistics</h2>
        <p className="text-muted-foreground mt-1">
          Last 4 weeks ({new Date(stats.period.start).toLocaleDateString()} - {new Date(stats.period.end).toLocaleDateString()})
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCost(stats.overview.totalCost)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Avg: {formatCost(stats.overview.averageCost)} per request
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.overview.totalRequests.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.overview.promptGenerations} prompts, {stats.overview.lyricsGenerations} lyrics
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tokens</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(stats.overview.totalTokens / 1000).toFixed(1)}K</div>
            <p className="text-xs text-muted-foreground mt-1">
              {(stats.overview.totalInputTokens / 1000).toFixed(1)}K in / {(stats.overview.totalOutputTokens / 1000).toFixed(1)}K out
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(stats.overview.averageDuration / 1000).toFixed(2)}s</div>
            <p className="text-xs text-muted-foreground mt-1">
              Average response time
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Cost Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Cost Analysis
          </CardTitle>
          <CardDescription>Per-generation cost breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Average Cost</p>
              <p className="text-3xl font-bold text-primary">{formatCost(stats.overview.averageCost)}</p>
              <p className="text-xs text-muted-foreground mt-1">Per generation</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Maximum Cost</p>
              <p className="text-3xl font-bold text-orange-600">{formatCost(stats.overview.maxCost)}</p>
              <p className="text-xs text-muted-foreground mt-1">Highest single request</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Minimum Cost</p>
              <p className="text-3xl font-bold text-green-600">{formatCost(stats.overview.minCost)}</p>
              <p className="text-xs text-muted-foreground mt-1">Lowest single request</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Weekly Breakdown
          </CardTitle>
          <CardDescription>Last 4 weeks of generation activity</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Period</TableHead>
                  <TableHead className="text-right">Requests</TableHead>
                  <TableHead className="text-right">Prompts</TableHead>
                  <TableHead className="text-right">Lyrics</TableHead>
                  <TableHead className="text-right">Total Cost</TableHead>
                  <TableHead className="text-right">Avg Cost</TableHead>
                  <TableHead className="text-right">Max Cost</TableHead>
                  <TableHead className="text-right">Tokens</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.weeklyStats.map((week, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{week.period}</TableCell>
                    <TableCell className="text-right">{week.totalRequests}</TableCell>
                    <TableCell className="text-right">{week.promptGenerations}</TableCell>
                    <TableCell className="text-right">{week.lyricsGenerations}</TableCell>
                    <TableCell className="text-right font-semibold">{formatCost(week.totalCost)}</TableCell>
                    <TableCell className="text-right">{formatCost(week.averageCost)}</TableCell>
                    <TableCell className="text-right text-orange-600">{formatCost(week.maxCost)}</TableCell>
                    <TableCell className="text-right">{(week.totalTokens / 1000).toFixed(1)}K</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Model Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Model Usage</CardTitle>
            <CardDescription>Breakdown by AI model</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.modelBreakdown.map((model) => (
                <div key={model.model} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{model.model}</p>
                      <p className="text-sm text-muted-foreground">
                        {model.requests} requests
                      </p>
                    </div>
                    <Badge variant="outline">{formatCost(model.totalCost)}</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {(model.totalTokens / 1000).toFixed(1)}K tokens
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{
                        width: `${(model.requests / stats.overview.totalRequests) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Request Types</CardTitle>
            <CardDescription>Breakdown by generation type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.requestTypeBreakdown.map((type) => (
                <div key={type.type} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium capitalize">
                        {type.type.replace('_', ' ')}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {type.count} requests
                      </p>
                    </div>
                    <Badge variant="outline">{formatCost(type.totalCost)}</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Avg: {formatCost(type.averageCost)} per request
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{
                        width: `${(type.count / stats.overview.totalRequests) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
