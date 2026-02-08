'use client';

import { useState, useEffect } from 'react';
import { Coins } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface CoinBalanceData {
  coins: number;
  subscription: {
    planName: string;
    monthlyCoins: number;
    stripeCurrentPeriodEnd: string;
  } | null;
}

export default function CoinBalance() {
  const [balance, setBalance] = useState<CoinBalanceData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      const response = await fetch('/api/user/coins');
      if (response.ok) {
        const data = await response.json();
        setBalance(data);
      }
    } catch (error) {
      console.error('Error fetching coin balance:', error);
    } finally {
      setLoading(false);
    }
  };

  // Refresh balance after generation
  useEffect(() => {
    const handleGenerationComplete = () => {
      fetchBalance();
    };

    window.addEventListener('generation-complete', handleGenerationComplete);
    return () => window.removeEventListener('generation-complete', handleGenerationComplete);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card">
        <Coins className="w-4 h-4 text-muted-foreground animate-pulse" />
        <span className="text-sm text-muted-foreground">Loading...</span>
      </div>
    );
  }

  if (!balance) {
    return null;
  }

  const isLowBalance = balance.coins < 5;

  return (
    <Link
      href="/pricing"
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
        isLowBalance
          ? 'border-red-500/50 bg-red-50 dark:bg-red-950/30 hover:border-red-500'
          : 'border-border bg-card hover:bg-secondary'
      }`}
      title="View pricing and manage subscription"
    >
      <Coins
        className={`w-4 h-4 ${
          isLowBalance ? 'text-red-600 dark:text-red-400' : 'text-primary'
        }`}
      />
      <span
        className={`text-sm font-medium ${
          isLowBalance ? 'text-red-600 dark:text-red-400' : 'text-foreground'
        }`}
      >
        {balance.coins}
      </span>
      {balance.subscription && (
        <span className="text-xs text-muted-foreground hidden lg:inline">
          ({balance.subscription.planName})
        </span>
      )}
    </Link>
  );
}
