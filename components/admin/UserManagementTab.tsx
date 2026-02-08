'use client';

import { useState, useEffect } from 'react';
import { User, Mail, Coins, Shield, Trash2, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import { maskAndTruncate } from '@/lib/integration-utils';

interface UserData {
  id: string;
  name: string | null;
  email: string | null;
  coins: number;
  isAdmin: boolean;
  createdAt: string;
  subscriptions: any[];
  _count: {
    prompts: number;
    transactions: number;
  };
}

export default function UserManagementTab() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [bulkCoins, setBulkCoins] = useState('');
  const [bulkIsAdmin, setBulkIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectUser = (userId: string) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUsers(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedUsers.size === users.length) {
      setSelectedUsers(new Set());
    } else {
      setSelectedUsers(new Set(users.map(u => u.id)));
    }
  };

  const handleBulkUpdate = async () => {
    if (selectedUsers.size === 0) {
      toast.error('No users selected');
      return;
    }

    const updates: any = {};
    if (bulkCoins !== '') {
      updates.coins = parseInt(bulkCoins, 10);
      if (isNaN(updates.coins)) {
        toast.error('Invalid coin amount');
        return;
      }
    }
    if (bulkIsAdmin !== null) {
      updates.isAdmin = bulkIsAdmin;
    }

    if (Object.keys(updates).length === 0) {
      toast.error('No updates specified');
      return;
    }

    try {
      const response = await fetch('/api/admin/users/bulk', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userIds: Array.from(selectedUsers),
          updates,
        }),
      });

      if (response.ok) {
        toast.success('Users updated successfully');
        fetchUsers();
        setSelectedUsers(new Set());
        setBulkCoins('');
        setBulkIsAdmin(null);
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to update users');
      }
    } catch (error) {
      console.error('Failed to update users:', error);
      toast.error('Failed to update users');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('User deleted successfully');
        fetchUsers();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to delete user');
      }
    } catch (error) {
      console.error('Failed to delete user:', error);
      toast.error('Failed to delete user');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedUsers.size === 0) {
      toast.error('No users selected');
      return;
    }

    if (!confirm(`Are you sure you want to delete ${selectedUsers.size} user(s)? This action cannot be undone and will delete all associated data (prompts, transactions, subscriptions, etc.).`)) {
      return;
    }

    try {
      const response = await fetch('/api/admin/users/bulk', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userIds: Array.from(selectedUsers),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        toast.success(data.message || 'Users deleted successfully');
        fetchUsers();
        setSelectedUsers(new Set());
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to delete users');
      }
    } catch (error) {
      console.error('Failed to delete users:', error);
      toast.error('Failed to delete users');
    }
  };

  if (loading) {
    return <div className="text-center py-8 text-muted-foreground">Loading users...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Bulk Actions */}
      {selectedUsers.size > 0 && (
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
          <h3 className="font-semibold text-foreground mb-4">
            Bulk Update ({selectedUsers.size} user{selectedUsers.size !== 1 ? 's' : ''} selected)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Set Coins</label>
              <input
                type="number"
                value={bulkCoins}
                onChange={(e) => setBulkCoins(e.target.value)}
                className="w-full bg-input border border-input rounded-lg px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Coin amount"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Set Admin Status</label>
              <select
                value={bulkIsAdmin === null ? '' : bulkIsAdmin.toString()}
                onChange={(e) => setBulkIsAdmin(e.target.value === '' ? null : e.target.value === 'true')}
                className="w-full bg-input border border-input rounded-lg px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">No change</option>
                <option value="true">Admin</option>
                <option value="false">Regular User</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                onClick={handleBulkUpdate}
                className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-4 py-2 rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                Apply
              </button>
              <button
                onClick={handleBulkDelete}
                className="flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground font-semibold px-4 py-2 rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
              <button
                onClick={() => setSelectedUsers(new Set())}
                className="bg-background border border-border hover:bg-accent text-foreground px-4 py-2 rounded-lg transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedUsers.size === users.length && users.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-border"
                  />
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">User</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Coins</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Role</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Prompts</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-foreground">Joined</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((user) => (
                <tr key={user.id} className={selectedUsers.has(user.id) ? 'bg-primary/5' : 'hover:bg-muted/50'}>
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedUsers.has(user.id)}
                      onChange={() => handleSelectUser(user.id)}
                      className="rounded border-border"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="bg-primary/10 p-2 rounded-lg">
                        <User className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium text-foreground">{user.name || 'No name'}</div>
                        <div className="text-sm text-muted-foreground">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 text-foreground">
                      <Coins className="w-4 h-4 text-primary" />
                      {user.coins}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {user.isAdmin ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary">
                        <Shield className="w-3 h-3" />
                        Admin
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground">User</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-foreground">{user._count.prompts}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDeleteUser(user.id)}
                      className="text-red-500 hover:text-red-700 transition-colors p-2"
                      title="Delete user"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
