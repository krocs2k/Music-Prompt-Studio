'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import StudioHeader from '@/components/studio-header';
import { BookTemplate, Loader2, Play } from 'lucide-react';
import { toast } from 'sonner';

export default function PresetsPage() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [presets, setPresets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      fetchPresets();
    }
  }, [status]);

  const fetchPresets = async () => {
    try {
      const response = await fetch('/api/presets');
      const data = await response.json();
      setPresets(data?.presets || []);
    } catch (error) {
      console.error('Failed to fetch presets:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPreset = (preset: any) => {
    // Store preset in sessionStorage and navigate to studio
    sessionStorage.setItem('loadedPreset', JSON.stringify(preset));
    router.push('/studio');
    toast.success('Preset loaded in studio!');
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

  const categories = Array.from(new Set(presets?.map?.(p => p?.category) || []));

  return (
    <div className="min-h-screen bg-background">
      <StudioHeader />
      
      <div className="max-w-[1400px] mx-auto p-6">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-amber-500/10 p-3 rounded-xl border border-amber-500/20">
              <BookTemplate className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Preset Templates</h1>
              <p className="text-muted-foreground">Pre-configured templates for common use cases</p>
            </div>
          </div>
        </div>

        {categories?.map?.(category => (
          <div key={category} className="mb-8">
            <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
              <span className="bg-primary/20 px-3 py-1 rounded-lg text-sm">{category}</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {presets
                ?.filter?.(p => p?.category === category)
                ?.map?.(preset => (
                  <div
                    key={preset?.id}
                    className="bg-card/50 backdrop-blur-sm rounded-2xl border border-border p-6 hover:border-primary transition-all group"
                  >
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-foreground mb-2">{preset?.name}</h3>
                      <p className="text-sm text-muted-foreground">{preset?.description}</p>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">Genre:</span>
                        <span className="text-foreground font-medium">{preset?.genre}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">Intent:</span>
                        <span className="text-foreground font-medium">{preset?.commercialIntent}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">Variations:</span>
                        <span className="text-foreground font-medium">{preset?.variationCount}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => loadPreset(preset)}
                      className="w-full bg-primary/20 hover:bg-primary/30 text-primary border border-primary hover:border-indigo-500/50 py-2 rounded-lg transition-all flex items-center justify-center gap-2 text-sm font-medium"
                    >
                      <Play className="w-4 h-4" />
                      Load in Studio
                    </button>
                  </div>
                )) || null}
            </div>
          </div>
        )) || null}
      </div>
    </div>
  );
}
