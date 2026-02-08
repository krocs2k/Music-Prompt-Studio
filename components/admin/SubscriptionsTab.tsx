'use client';

import { useState, useEffect } from 'react';
import { CreditCard, Calendar, CheckCircle, XCircle, Search, Archive, ArchiveRestore, Filter } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Subscription {
  id: string;
  stripeSubscriptionId: string;
  planName: string;
  monthlyCoins: number;
  status: string;
  stripeCurrentPeriodEnd: string | null;
  createdAt: string;
  archived: boolean;
  user: {
    id: string;
    name: string | null;
    email: string | null;
    coins: number;
  };
}

export default function SubscriptionsTab() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubscriptions, setSelectedSubscriptions] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showArchived, setShowArchived] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [archiving, setArchiving] = useState(false);

  useEffect(() => {
    fetchSubscriptions();
  }, [statusFilter, showArchived, searchQuery]);

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (showArchived) params.append('showArchived', 'true');
      if (searchQuery) params.append('search', searchQuery);

      const response = await fetch(`/api/admin/subscriptions?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setSubscriptions(data.subscriptions);
        setSelectedSubscriptions([]); // Clear selection when data refreshes
      }
    } catch (error) {
      console.error('Failed to fetch subscriptions:', error);
      toast.error('Failed to load subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSubscription = (id: string) => {
    setSelectedSubscriptions(prev => 
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedSubscriptions.length === subscriptions.length) {
      setSelectedSubscriptions([]);
    } else {
      setSelectedSubscriptions(subscriptions.map(s => s.id));
    }
  };

  const handleArchiveSelected = async (archive: boolean) => {
    if (selectedSubscriptions.length === 0) {
      toast.error('No subscriptions selected');
      return;
    }

    // Confirm action
    const action = archive ? 'archive' : 'unarchive';
    if (!confirm(`Are you sure you want to ${action} ${selectedSubscriptions.length} subscription(s)?`)) {
      return;
    }

    try {
      setArchiving(true);
      const response = await fetch('/api/admin/subscriptions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscriptionIds: selectedSubscriptions,
          archived: archive,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        toast.success(data.message);
        fetchSubscriptions();
      } else {
        const error = await response.json();
        toast.error(error.error || `Failed to ${action} subscriptions`);
      }
    } catch (error) {
      console.error(`Failed to ${archive ? 'archive' : 'unarchive'} subscriptions:`, error);
      toast.error(`Failed to ${archive ? 'archive' : 'unarchive'} subscriptions`);
    } finally {
      setArchiving(false);
    }
  };

  const handleArchiveCancelled = async () => {
    const cancelledSubs = subscriptions.filter(s => s.status === 'canceled' && !s.archived);
    
    if (cancelledSubs.length === 0) {
      toast.error('No cancelled subscriptions to archive');
      return;
    }

    if (!confirm(`Archive all ${cancelledSubs.length} cancelled subscription(s)?`)) {
      return;
    }

    try {
      setArchiving(true);
      const response = await fetch('/api/admin/subscriptions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscriptionIds: cancelledSubs.map(s => s.id),
          archived: true,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        toast.success(data.message);
        fetchSubscriptions();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to archive subscriptions');
      }
    } catch (error) {
      console.error('Failed to archive cancelled subscriptions:', error);
      toast.error('Failed to archive cancelled subscriptions');
    } finally {
      setArchiving(false);
    }
  };

  const getStatusIcon = (status: string) => {
    if (status === 'active') {
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
    return <XCircle className="w-4 h-4 text-red-500" />;
  };

  const cancelledCount = subscriptions.filter(s => s.status === 'canceled' && !s.archived).length;

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Loading subscriptions...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Filters and Search */}
      <div className="flex flex-wrap gap-4 items-center justify-between bg-card p-4 rounded-lg border border-border">
        <div className="flex flex-wrap gap-4 items-center flex-1">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by email or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-md border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="canceled">Canceled</option>
              <option value="incomplete">Incomplete</option>
              <option value="past_due">Past Due</option>
              <option value="trialing">Trialing</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </div>

          {/* Show Archived Toggle */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
              className="rounded border-border text-primary focus:ring-primary"
            />
            <span className="text-sm text-foreground">Show Archived</span>
          </label>
        </div>

        {/* Archive Cancelled Button */}
        {cancelledCount > 0 && !showArchived && (
          <Button
            onClick={handleArchiveCancelled}
            disabled={archiving}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <Archive className="w-4 h-4" />
            Archive Cancelled ({cancelledCount})
          </Button>
        )}
      </div>

      {/* Bulk Actions */}
      {selectedSubscriptions.length > 0 && (
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">
            {selectedSubscriptions.length} subscription(s) selected
          </span>
          <div className="flex gap-2">
            {!showArchived && (
              <Button
                onClick={() => handleArchiveSelected(true)}
                disabled={archiving}
                variant="destructive"
                size="sm"
                className="gap-2"
              >
                <Archive className="w-4 h-4" />
                Archive Selected
              </Button>
            )}
            {showArchived && (
              <Button
                onClick={() => handleArchiveSelected(false)}
                disabled={archiving}
                variant="default"
                size="sm"
                className="gap-2"
              >
                <ArchiveRestore className="w-4 h-4" />
                Unarchive Selected
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedSubscriptions.length === subscriptions.length && subscriptions.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-border text-primary focus:ring-primary"
                  />
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">User</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Plan</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Status</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Coins/Month</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Current Period End</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Stripe ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {subscriptions.map((sub) => (
                <tr 
                  key={sub.id} 
                  className={`hover:bg-muted/50 ${sub.archived ? 'opacity-60' : ''}`}
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedSubscriptions.includes(sub.id)}
                      onChange={() => handleSelectSubscription(sub.id)}
                      className="rounded border-border text-primary focus:ring-primary"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <div className="font-medium text-foreground">{sub.user.name || 'No name'}</div>
                      <div className="text-sm text-muted-foreground">{sub.user.email}</div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-foreground">{sub.planName}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(sub.status)}
                      <span className="capitalize text-foreground">{sub.status}</span>
                      {sub.archived && (
                        <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-muted text-muted-foreground">
                          Archived
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-foreground">{sub.monthlyCoins}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {sub.stripeCurrentPeriodEnd
                      ? new Date(sub.stripeCurrentPeriodEnd).toLocaleDateString()
                      : 'N/A'}
                  </td>
                  <td className="px-4 py-3">
                    <code className="text-xs text-muted-foreground">{sub.stripeSubscriptionId.substring(0, 20)}...</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {subscriptions.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          {searchQuery || statusFilter !== 'all' || showArchived
            ? 'No subscriptions found matching the filters'
            : 'No subscriptions found'}
        </div>
      )}
    </div>
  );
}
