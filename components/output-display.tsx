'use client';

import { useState } from 'react';
import { Copy, Check, FileText, Download, Heart, Share2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface OutputDisplayProps {
  output: any;
  isGenerating: boolean;
  promptId: string | null;
}

export default function OutputDisplay({ output, isGenerating, promptId }: OutputDisplayProps) {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const copyToClipboard = async (text: string, sectionName: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(sectionName);
      toast.success(`${sectionName} copied to clipboard`);
      setTimeout(() => setCopiedSection(null), 2000);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const copyAll = async () => {
    if (!output) return;

    const section2Array = Array.isArray(output?.section2) ? output.section2 : JSON.parse(output?.section2 || '[]');
    const variationsText = section2Array
      ?.map?.((v: string, i: number) => `Variation ${i + 1}:\n${v}`)
      ?.join?.('\n\n') || '';

    const fullText = `SECTION 0: Settings Summary\n${output?.section0 || ''}\n\nSECTION 1: Lyrics/Instrumental Direction\n${output?.section1 || ''}\n\nSECTION 2: Style Prompt Variations\n${variationsText}\n\nSECTION 3: Exclusions\n${output?.section3 || ''}\n\nSECTION 4: Optional Control Hints\n${output?.section4 || ''}`;

    await copyToClipboard(fullText, 'All sections');
  };

  const exportAsText = () => {
    if (!output) return;

    const section2Array = Array.isArray(output?.section2) ? output.section2 : JSON.parse(output?.section2 || '[]');
    const variationsText = section2Array
      ?.map?.((v: string, i: number) => `Variation ${i + 1}:\n${v}`)
      ?.join?.('\n\n') || '';

    const fullText = `SUNO V5 HIT PROMPT STUDIO\nGenerated: ${new Date().toLocaleString()}\n\n${'='.repeat(80)}\n\nSECTION 0: Settings Summary\n${output?.section0 || ''}\n\n${'='.repeat(80)}\n\nSECTION 1: Lyrics/Instrumental Direction\n${output?.section1 || ''}\n\n${'='.repeat(80)}\n\nSECTION 2: Style Prompt Variations\n${variationsText}\n\n${'='.repeat(80)}\n\nSECTION 3: Exclusions\n${output?.section3 || ''}\n\n${'='.repeat(80)}\n\nSECTION 4: Optional Control Hints\n${output?.section4 || ''}`;

    const blob = new Blob([fullText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `suno-prompt-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Prompt exported as text file');
  };

  const toggleFavorite = async () => {
    if (!promptId) return;

    try {
      const response = await fetch('/api/favorites', {
        method: isFavorited ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promptId }),
      });

      if (!response.ok) throw new Error('Failed to update favorite');

      setIsFavorited(!isFavorited);
      toast.success(isFavorited ? 'Removed from favorites' : 'Added to favorites');
    } catch (error) {
      toast.error('Failed to update favorite');
    }
  };

  const sharePrompt = async () => {
    if (!promptId) return;

    setIsSharing(true);
    try {
      const response = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promptId }),
      });

      if (!response.ok) throw new Error('Failed to share prompt');

      toast.success('Prompt shared to community!');
    } catch (error) {
      toast.error('Failed to share prompt');
    } finally {
      setIsSharing(false);
    }
  };

  if (isGenerating) {
    return (
      <div className="bg-card/95 card-texture backdrop-blur-sm rounded-2xl border border-border p-12">
        <div className="flex flex-col items-center justify-center gap-6 text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <div className="w-full max-w-md space-y-3">
            <h3 className="text-lg font-semibold text-foreground mb-1">Generating Your Prompt</h3>
            <p className="text-sm text-muted-foreground">Music Prompt Studio is crafting your perfect music prompt...</p>
            
            {/* Progress Bar Animation */}
            <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary via-primary/60 to-primary animate-progress-pulse rounded-full"></div>
            </div>
            
            <p className="text-xs text-muted-foreground/70 mt-2">
              ✨ Analyzing style references • Building structure • Optimizing for streaming
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!output) {
    return (
      <div className="bg-card/95 card-texture backdrop-blur-sm rounded-2xl border border-border p-12">
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <div className="bg-primary/15 p-4 rounded-2xl border border-border">
            <FileText className="w-12 h-12 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-1">No Output Yet</h3>
            <p className="text-sm text-muted-foreground">Configure your prompt and click Generate to see your music prompt here</p>
          </div>
        </div>
      </div>
    );
  }

  const section2Array = Array.isArray(output?.section2) ? output.section2 : JSON.parse(output?.section2 || '[]');

  return (
    <div className="space-y-4">
      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={copyAll}
          className="flex items-center gap-2 px-4 py-2 bg-primary/20 text-primary border border-indigo-500/30 rounded-lg hover:bg-primary/30 transition-all text-sm font-medium"
        >
          {copiedSection === 'All sections' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          Copy All
        </button>
        <button
          onClick={exportAsText}
          className="flex items-center gap-2 px-4 py-2 bg-secondary text-muted-foreground border border-border rounded-lg hover:border-slate-600 transition-all text-sm font-medium"
        >
          <Download className="w-4 h-4" />
          Export
        </button>
        {promptId && (
          <>
            <button
              onClick={toggleFavorite}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm font-medium ${
                isFavorited
                  ? 'bg-pink-500/20 text-pink-400 border border-pink-500/30'
                  : 'bg-secondary text-muted-foreground border border-border hover:border-slate-600'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
              {isFavorited ? 'Favorited' : 'Favorite'}
            </button>
            <button
              onClick={sharePrompt}
              disabled={isSharing}
              className="flex items-center gap-2 px-4 py-2 bg-secondary text-muted-foreground border border-border rounded-lg hover:border-slate-600 transition-all text-sm font-medium disabled:opacity-50"
            >
              {isSharing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
              Share
            </button>
          </>
        )}
      </div>

      {/* Section 0: Settings Summary */}
      <SectionCard
        title="SECTION 0: Settings Summary"
        content={output?.section0 || ''}
        onCopy={(text) => copyToClipboard(text, 'Section 0')}
        isCopied={copiedSection === 'Section 0'}
      />

      {/* Section 1: Lyrics/Instrumental Direction */}
      <SectionCard
        title="SECTION 1: Lyrics/Instrumental Direction"
        content={output?.section1 || ''}
        onCopy={(text) => copyToClipboard(text, 'Section 1')}
        isCopied={copiedSection === 'Section 1'}
        monospace
      />

      {/* Section 2: Style Prompt Variations */}
      <div className="bg-card/95 card-texture backdrop-blur-sm rounded-2xl border border-border p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
            SECTION 2: Style Prompt Variations
          </h3>
        </div>
        <div className="space-y-3">
          {section2Array?.map?.((variation: string, index: number) => (
            <div key={index} className="bg-secondary rounded-lg border border-border p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-primary">Variation {index + 1}</span>
                <button
                  onClick={() => copyToClipboard(variation, `Variation ${index + 1}`)}
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  {copiedSection === `Variation ${index + 1}` ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              <pre className="text-xs text-foreground whitespace-pre-wrap font-mono leading-relaxed">
                {variation}
              </pre>
            </div>
          )) || null}
        </div>
      </div>

      {/* Section 3: Exclusions */}
      <SectionCard
        title="SECTION 3: Exclusions"
        content={output?.section3 || ''}
        onCopy={(text) => copyToClipboard(text, 'Section 3')}
        isCopied={copiedSection === 'Section 3'}
      />

      {/* Section 4: Optional Control Hints */}
      <SectionCard
        title="SECTION 4: Optional Control Hints"
        content={output?.section4 || ''}
        onCopy={(text) => copyToClipboard(text, 'Section 4')}
        isCopied={copiedSection === 'Section 4'}
      />
    </div>
  );
}

function SectionCard({
  title,
  content,
  onCopy,
  isCopied,
  monospace = false,
}: {
  title: string;
  content: string;
  onCopy: (text: string) => void;
  isCopied: boolean;
  monospace?: boolean;
}) {
  return (
    <div className="bg-card/95 card-texture backdrop-blur-sm rounded-2xl border border-border p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">{title}</h3>
        <button
          onClick={() => onCopy(content)}
          className="text-muted-foreground hover:text-primary transition-colors"
        >
          {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
      <div className={`text-sm text-foreground whitespace-pre-wrap leading-relaxed ${monospace ? 'font-mono' : ''}`}>
        {content}
      </div>
    </div>
  );
}
