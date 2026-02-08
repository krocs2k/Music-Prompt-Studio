'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import StudioHeader from '@/components/studio-header';
import { Users, Loader2, Eye, Copy, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

export default function CommunityPage() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [sharedPrompts, setSharedPrompts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      fetchSharedPrompts();
    }
  }, [status]);

  const fetchSharedPrompts = async () => {
    try {
      const response = await fetch('/api/community');
      const data = await response.json();
      setSharedPrompts(data?.sharedPrompts || []);
    } catch (error) {
      console.error('Failed to fetch shared prompts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const copyPrompt = async (prompt: any, sharedPromptId: string) => {
    try {
      const section2Array = Array.isArray(prompt?.section2) 
        ? prompt.section2 
        : JSON.parse(prompt?.section2 || '[]');
      
      const firstVariation = section2Array?.[0] || '';
      await navigator.clipboard.writeText(firstVariation);
      
      // Increment copy count
      await fetch(`/api/community?action=copy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promptId: prompt?.id }),
      });
      
      toast.success('Prompt copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy prompt');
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
            <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
              <Users className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Community Prompts</h1>
              <p className="text-muted-foreground">Discover and use prompts shared by the community</p>
            </div>
          </div>
        </div>

        {sharedPrompts?.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-16 h-16 text-slate-700 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-muted-foreground mb-2">No shared prompts yet</h3>
            <p className="text-slate-500">Be the first to share a prompt with the community!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sharedPrompts?.map?.(shared => {
              const prompt = shared?.prompt;
              return (
                <div
                  key={shared?.id}
                  className="bg-card/50 backdrop-blur-sm rounded-2xl border border-border p-6 hover:border-emerald-500/30 transition-all"
                >
                  <div className="mb-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <span className="inline-block bg-emerald-500/20 text-emerald-400 text-xs px-2 py-1 rounded mb-2">
                          {prompt?.genre}
                        </span>
                        <h3 className="text-lg font-semibold text-foreground line-clamp-2">
                          {prompt?.rawIdea?.substring?.(0, 60) || ''}...
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mb-2">
                      By {prompt?.user?.name || 'Anonymous'}
                    </p>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">Intent:</span>
                      <span className="text-foreground font-medium text-xs">{prompt?.commercialIntent}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <div className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {shared?.views || 0}
                      </div>
                      <div className="flex items-center gap-1">
                        <Copy className="w-3 h-3" />
                        {shared?.copies || 0}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => copyPrompt(prompt, shared?.id)}
                    className="w-full bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 hover:border-emerald-500/50 py-2 rounded-lg transition-all flex items-center justify-center gap-2 text-sm font-medium"
                  >
                    <Copy className="w-4 h-4" />
                    Copy Prompt
                  </button>
                </div>
              );
            }) || null}
          </div>
        )}
      </div>
    </div>
  );
}
