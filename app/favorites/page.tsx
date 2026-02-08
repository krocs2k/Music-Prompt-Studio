'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import StudioHeader from '@/components/studio-header';
import { Heart, Loader2 } from 'lucide-react';
import PromptCard from '@/components/prompt-card';

export default function FavoritesPage() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      fetchFavorites();
    }
  }, [status]);

  const fetchFavorites = async () => {
    try {
      const response = await fetch('/api/favorites');
      const data = await response.json();
      setFavorites(data?.favorites || []);
    } catch (error) {
      console.error('Failed to fetch favorites:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <StudioHeader />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <StudioHeader />
      
      <div className="max-w-[1400px] mx-auto p-6">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-pink-500/10 p-3 rounded-xl border border-pink-500/20">
              <Heart className="w-6 h-6 text-pink-500 fill-current" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Favorite Prompts</h1>
              <p className="text-muted-foreground">Your saved collection of best prompts</p>
            </div>
          </div>
        </div>

        {favorites?.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="w-16 h-16 text-slate-700 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-muted-foreground mb-2">No favorites yet</h3>
            <p className="text-slate-500">Add prompts to favorites from your generation history</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites?.map?.(fav => (
              <PromptCard key={fav?.id} prompt={fav?.prompt} onUpdate={fetchFavorites} isFavorited />
            )) || null}
          </div>
        )}
      </div>
    </div>
  );
}
