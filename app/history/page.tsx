'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import StudioHeader from '@/components/studio-header';
import { History, Loader2, Search, Calendar, Filter } from 'lucide-react';
import PromptCard from '@/components/prompt-card';

export default function HistoryPage() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [prompts, setPrompts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGenre, setFilterGenre] = useState('All');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      fetchPrompts();
    }
  }, [status]);

  const fetchPrompts = async () => {
    try {
      const response = await fetch('/api/prompts');
      const data = await response.json();
      setPrompts(data?.prompts || []);
    } catch (error) {
      console.error('Failed to fetch prompts:', error);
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

  const genres = ['All', ...Array.from(new Set(prompts?.map?.(p => p?.genre) || []))];
  const filteredPrompts = prompts?.filter?.(prompt => {
    const matchesSearch = prompt?.rawIdea?.toLowerCase?.()?.includes?.(searchQuery.toLowerCase()) || false;
    const matchesGenre = filterGenre === 'All' || prompt?.genre === filterGenre;
    return matchesSearch && matchesGenre;
  }) || [];

  return (
    <div className="min-h-screen bg-background">
      <StudioHeader />
      
      <div className="max-w-[1400px] mx-auto p-6">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-primary/10 p-3 rounded-xl border border-border">
              <History className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Generation History</h1>
              <p className="text-muted-foreground">View and manage all your generated prompts</p>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row gap-4 mt-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by description..."
                className="w-full bg-card/50 border border-border rounded-lg pl-11 pr-4 py-3 text-foreground placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <select
                value={filterGenre}
                onChange={(e) => setFilterGenre(e.target.value)}
                className="bg-card/50 border border-border rounded-lg pl-11 pr-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {genres?.map?.(genre => (
                  <option key={genre} value={genre}>{genre}</option>
                )) || null}
              </select>
            </div>
          </div>
        </div>

        {filteredPrompts?.length === 0 ? (
          <div className="text-center py-20">
            <Calendar className="w-16 h-16 text-slate-700 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-muted-foreground mb-2">No prompts found</h3>
            <p className="text-slate-500">Start generating prompts to see them here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPrompts?.map?.(prompt => (
              <PromptCard key={prompt?.id} prompt={prompt} onUpdate={fetchPrompts} />
            )) || null}
          </div>
        )}
      </div>
    </div>
  );
}
