'use client';

import { useState } from 'react';
import { Heart, Copy, Share2, Calendar, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface PromptCardProps {
  prompt: any;
  onUpdate?: () => void;
  isFavorited?: boolean;
}

export default function PromptCard({ prompt, onUpdate, isFavorited: initialFavorited = false }: PromptCardProps) {
  const router = useRouter();
  const [isFavorited, setIsFavorited] = useState(initialFavorited || (prompt?.favorites?.length || 0) > 0);
  const [isDeleting, setIsDeleting] = useState(false);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      const response = await fetch('/api/favorites', {
        method: isFavorited ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promptId: prompt?.id }),
      });

      if (!response.ok) throw new Error('Failed to update favorite');

      setIsFavorited(!isFavorited);
      toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites');
      onUpdate?.();
    } catch (error) {
      toast.error('Failed to update favorite');
    }
  };

  const copyPrompt = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      const section2Array = Array.isArray(prompt?.section2) 
        ? prompt.section2 
        : JSON.parse(prompt?.section2 || '[]');
      
      const firstVariation = section2Array?.[0] || '';
      await navigator.clipboard.writeText(firstVariation);
      toast.success('First variation copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy prompt');
    }
  };

  const deletePrompt = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm('Are you sure you want to delete this prompt? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(true);
    
    try {
      const response = await fetch(`/api/prompts/${prompt?.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete prompt');

      toast.success('Prompt deleted successfully');
      onUpdate?.();
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete prompt');
      setIsDeleting(false);
    }
  };

  const viewDetails = () => {
    // Store prompt details in sessionStorage and navigate to studio
    sessionStorage.setItem('viewPrompt', JSON.stringify(prompt));
    router.push('/studio');
  };

  return (
    <div
      onClick={viewDetails}
      className="bg-card/50 backdrop-blur-sm rounded-2xl border border-border p-6 hover:border-indigo-500/30 transition-all cursor-pointer group"
    >
      <div className="mb-4">
        <div className="flex items-start justify-between mb-2">
          <span className="inline-block bg-indigo-500/20 text-primary text-xs px-2 py-1 rounded">
            {prompt?.genre}
          </span>
          <button
            onClick={toggleFavorite}
            className={`transition-colors ${
              isFavorited ? 'text-pink-500' : 'text-slate-500 hover:text-pink-500'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
          </button>
        </div>
        <h3 className="text-lg font-semibold text-foreground line-clamp-2 mb-2">
          {prompt?.rawIdea?.substring?.(0, 100) || ''}...
        </h3>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">Intent:</span>
          <span className="text-foreground font-medium text-xs">{prompt?.commercialIntent}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">Variations:</span>
          <span className="text-foreground font-medium">{prompt?.variationCount}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Calendar className="w-3 h-3" />
          {new Date(prompt?.createdAt).toLocaleDateString()}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={copyPrompt}
          className="flex-1 bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground border border-slate-700 hover:border-slate-600 py-2 rounded-lg transition-all flex items-center justify-center gap-2 text-sm font-medium"
        >
          <Copy className="w-4 h-4" />
          Copy
        </button>
        <button
          onClick={deletePrompt}
          disabled={isDeleting}
          className="bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/30 hover:border-destructive/50 py-2 px-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          title="Delete prompt"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
