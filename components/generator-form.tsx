'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Loader2, Lock, LockOpen, Coins } from 'lucide-react';
import { toast } from 'sonner';

interface GeneratorFormProps {
  onGenerate: (output: any, promptId: string) => void;
  isGenerating: boolean;
  setIsGenerating: (value: boolean) => void;
  initialValues?: any;
}

const MODES = [
  'Hit Song (Vocal)',
  'Instrumental-Only',
  'Film/TV Cue (Underscore)'
];

const GENRE_CATEGORIES: { [key: string]: string[] } = {
  'Ambient': ['Atmospheric', 'Chillwave', 'Dark Ambient'],
  'Blues': ['Delta Blues', 'Electric Blues', 'Chicago Blues'],
  'Classical': ['Baroque', 'Romantic', 'Modern Classical'],
  'Electronic': ['EDM', 'House', 'Techno', 'Dubstep', 'Electro Swing', 'Trance', 'Drum and Bass', 'Synthwave', 'Electropop'],
  'Rock': ['Classic Rock', 'Hard Rock', 'Punk Rock', 'Progressive Rock'],
  'Folk': ['Folk Rock', 'Indie Folk', 'Traditional Folk'],
  'Jazz': ['Bebop', 'Smooth Jazz', 'Swing'],
  'Hip Hop': ['Boom Bap', 'Trap', 'Lofi Hip Hop'],
  'Pop': ['Synth-pop', 'Electropop', 'Indie Pop'],
  'Metal': ['Heavy Metal', 'Death Metal', 'Black Metal'],
  'Country': ['Bluegrass', 'Honky Tonk', 'Outlaw Country', 'Country Pop'],
  'Reggae': ['Roots Reggae', 'Dub', 'Dancehall', 'Lovers Rock', 'Ragga'],
  'World': ['Afrobeat', 'Flamenco', 'Salsa', 'Bossa Nova', 'Calypso', 'Klezmer', 'Celtic'],
  'Experimental': ['Noise', 'Industrial', 'Avant-garde', 'Experimental Rock', 'Experimental Metal'],
  'Other Genres': ['Gospel', 'Soul', 'R&B', 'Funk', 'Disco', 'Latin', 'Reggaeton', 'Ska', 'Punk', 'Post-punk', 'New Wave', 'Alternative', 'Emo', 'Hardcore', 'Post-rock'],
  'Genre Fusion': ['Country Rock', 'Jazz Fusion', 'Latin Jazz', 'Folk Metal', 'Hip Hop Soul', 'Reggae Rock', 'Synthpop', 'Blues Rock', 'Electronicore', 'Funk Rock', 'Psychedelic Soul', 'Trip Hop', 'Ambient House', 'Nu Jazz', 'Dance Punk'],
};

const COMMERCIAL_INTENTS = [
  'Streaming Hit',
  'Radio',
  'Sync (TV/Film)',
  'Artist Demo',
  'Film Trailer',
  'Background Music',
  'Podcast Intro',
  'Commercial/Ad'
];

const VARIATION_FOCUS = [
  'Arrangement',
  'Groove',
  'Harmony',
  'Texture',
  'Mix'
];

const REFERENCE_STRENGTH = ['Subtle', 'Balanced', 'Strong'];

const LENGTHS = ['1:00', '1:30', '2:00', '2:30', '3:00', '3:30', '4:00', '4:30', '5:00'];

const ENERGY_ARCS = [
  'Standard Pop (Verse-Chorus Lift)',
  'Hook-First (High Energy Start)',
  'Slow Build (Crescendo)',
  'Drop-then-Lift (EDM style)',
  'Steady Groove (Vibe/Lo-fi)',
  'Three-Act Escalation (Trailer)',
  'Intimate to Anthem (Power Ballad)',
  'Tension & Release (Dark/Cinematic)',
  'Explosive Finale (Rock/Epic)',
  'Ebb & Flow (Dynamic Journey)',
  'Relentless Drive (Club/Workout)',
  'Minimalist / Strip-Back (Acoustic)'
];

const VOCAL_TYPES = ['Male', 'Female', 'Mixed', 'Choir', 'None'];

const MUSICAL_MODES = [
  'None',
  'Ionian',
  'Dorian',
  'Phrygian',
  'Lydian',
  'Mixolydian',
  'Aeolian',
  'Locrian',
  'Harmonic Minor',
  'Locrian ♮6',
  'Ionian ♯5',
  'Dorian ♯4',
  'Phrygian Dominant',
  'Lydian ♯2',
  'Ultra-Locrian',
  'Melodic Minor',
  'Dorian ♭2',
  'Lydian Augmented',
  'Lydian Dominant',
  'Mixolydian ♭6',
  'Locrian ♮2',
  'Altered Scale (Super Locrian)',
  'Major Pentatonic',
  'Minor Pentatonic',
  'Blues Scale',
  'Whole Tone',
  'Diminished (Half-Whole)',
  'Diminished (Whole-Half)',
  'Augmented Scale',
  'Chromatic',
  'Double Harmonic Major',
  'Hungarian Minor',
  'Persian Scale',
  'Arabic Scale',
  'Japanese In Sen',
  'Hirajoshi',
  'Egyptian Scale',
];

export default function GeneratorForm({ onGenerate, isGenerating, setIsGenerating, initialValues }: GeneratorFormProps) {
  const [rawIdea, setRawIdea] = useState(initialValues?.rawIdea || '');
  const [mode, setMode] = useState(initialValues?.mode || 'Hit Song (Vocal)');
  const [songTopic, setSongTopic] = useState(initialValues?.songTopic || '');
  const [hookIdea, setHookIdea] = useState(initialValues?.hookIdea || '');
  const [lyrics, setLyrics] = useState(initialValues?.lyrics || '');
  const [tempo, setTempo] = useState(initialValues?.tempo || '');
  const [key, setKey] = useState(initialValues?.key || '');
  const [length, setLength] = useState(initialValues?.length || '2:00');
  const [energyArc, setEnergyArc] = useState(initialValues?.energyArc || 'Standard Pop (Verse-Chorus Lift)');
  const [vocalType, setVocalType] = useState(initialValues?.vocalType || 'Female');
  const [explicitContent, setExplicitContent] = useState(initialValues?.explicitContent ?? false);
  const [genre, setGenre] = useState(initialValues?.genre || 'Synth-pop');
  const [genreLock, setGenreLock] = useState(initialValues?.genreLock || false);
  const [commercialIntent, setCommercialIntent] = useState(initialValues?.commercialIntent || 'Streaming Hit');
  const [variationCount, setVariationCount] = useState(initialValues?.variationCount || 3);
  const [variationFocus, setVariationFocus] = useState(initialValues?.variationFocus || 'Arrangement');
  const [referenceStrength, setReferenceStrength] = useState(initialValues?.referenceStrength || 'Balanced');
  const [artifactSafe, setArtifactSafe] = useState(initialValues?.artifactSafe ?? true);
  const [stemSafe, setStemSafe] = useState(initialValues?.stemSafe ?? true);
  const [dialogueSafe, setDialogueSafe] = useState(initialValues?.dialogueSafe ?? true);
  const [musicalMode, setMusicalMode] = useState(initialValues?.musicalMode || 'None');
  const [isGeneratingLyrics, setIsGeneratingLyrics] = useState(false);
  const [coinBalance, setCoinBalance] = useState<number | null>(null);

  // Fetch coin balance on mount and when generation completes
  useEffect(() => {
    fetchCoinBalance();

    const handleGenerationComplete = () => {
      fetchCoinBalance();
    };

    window.addEventListener('generation-complete', handleGenerationComplete);
    return () => window.removeEventListener('generation-complete', handleGenerationComplete);
  }, []);

  const fetchCoinBalance = async () => {
    try {
      const response = await fetch('/api/user/coins');
      if (response.ok) {
        const data = await response.json();
        setCoinBalance(data.coins);
      }
    } catch (error) {
      console.error('Error fetching coin balance:', error);
    }
  };

  const handleGenerateLyrics = async () => {
    if (!rawIdea.trim()) {
      toast.error('Please enter style references first');
      return;
    }

    // Check coin balance before generating
    if (coinBalance !== null && coinBalance < 1) {
      toast.error(
        <div className="flex items-center gap-2">
          <Coins className="w-5 h-5" />
          <div>
            <div className="font-semibold">Insufficient Coins</div>
            <div className="text-sm">You need at least 1 coin to generate lyrics. Current balance: {coinBalance}</div>
          </div>
        </div>,
        { duration: 5000 }
      );
      return;
    }

    setIsGeneratingLyrics(true);
    try {
      const response = await fetch('/api/generate-lyrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawIdea,
          mode,
          songTopic,
          hookIdea,
          genre,
        }),
      });

      if (!response.ok) {
        throw new Error('Lyrics generation failed');
      }

      const data = await response.json();
      setLyrics(data.lyrics);
      toast.success('Lyrics generated successfully!');
      
      // Refresh coin balance after successful generation
      window.dispatchEvent(new Event('generation-complete'));
    } catch (error: any) {
      console.error('Lyrics generation error:', error);
      toast.error(error?.message || 'Failed to generate lyrics');
    } finally {
      setIsGeneratingLyrics(false);
    }
  };

  const handleGenerate = async () => {
    if (!rawIdea.trim()) {
      toast.error('Please enter style references');
      return;
    }

    // Check coin balance before generating
    if (coinBalance !== null && coinBalance < 1) {
      toast.error(
        <div className="flex items-center gap-2">
          <Coins className="w-5 h-5" />
          <div>
            <div className="font-semibold">Insufficient Coins</div>
            <div className="text-sm">You need at least 1 coin to generate a prompt. Current balance: {coinBalance}</div>
          </div>
        </div>,
        { duration: 5000 }
      );
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawIdea,
          mode,
          songTopic,
          hookIdea,
          lyrics,
          tempo,
          key,
          length,
          energyArc,
          vocalType,
          explicitContent,
          genre,
          genreLock,
          commercialIntent,
          variationCount,
          variationFocus,
          referenceStrength,
          artifactSafe,
          stemSafe,
          dialogueSafe,
          musicalMode,
        }),
      });

      if (!response.ok) {
        throw new Error('Generation failed');
      }

      const reader = response?.body?.getReader();
      if (!reader) {
        throw new Error('No reader available');
      }

      const decoder = new TextDecoder();
      let partialRead = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        partialRead += decoder.decode(value, { stream: true });
        let lines = partialRead.split('\n');
        partialRead = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              return;
            }

            try {
              const parsed = JSON.parse(data);
              if (parsed.status === 'completed') {
                onGenerate(parsed.result, parsed.promptId);
                toast.success('Prompt generated successfully!');
                
                // Refresh coin balance after successful generation
                window.dispatchEvent(new Event('generation-complete'));
                
                setIsGenerating(false);
                return;
              } else if (parsed.status === 'error') {
                throw new Error(parsed?.message || 'Generation failed');
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }
    } catch (error: any) {
      console.error('Generation error:', error);
      toast.error(error?.message || 'Failed to generate prompt');
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-card/95 card-texture backdrop-blur-sm rounded-2xl border border-border p-6 space-y-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="bg-primary/15 p-2 rounded-lg border border-border">
          <Sparkles className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">Prompt Generator</h2>
          <p className="text-sm text-muted-foreground">Configure your music prompt</p>
        </div>
      </div>

      {/* Style References */}
      <div>
        <label htmlFor="rawIdea" className="block text-sm font-medium text-foreground mb-2">
          Style References
          <span className="block text-xs text-muted-foreground mt-1 font-normal">The Musical DNA that drives the entire generation process</span>
        </label>
        <textarea
          id="rawIdea"
          value={rawIdea}
          onChange={(e) => setRawIdea(e.target.value)}
          className="w-full bg-input border border-input rounded-lg px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all min-h-[120px] resize-none"
          placeholder="E.g., '90s west coast hip hop drums, warm analog synth pads, vintage tape saturation, punchy kick transients...'"
          disabled={isGenerating}
        />
        <div className="mt-2 text-xs text-muted-foreground bg-secondary rounded-lg p-3 border border-input/50 space-y-1">
          <p><strong className="text-primary">Technical Abstraction:</strong> Artist/song names are sanitized into abstract descriptors (e.g., "90s Dr. Dre drums" → "dry, punchy mid-90s west coast percussion")</p>
          <p><strong className="text-primary">Instrument Palette:</strong> Determines the generic families of instruments and sound design terms</p>
          <p><strong className="text-primary">Era & Production:</strong> Influences time-period keywords like "vintage tape saturation" or "lo-fi bit-crushed textures"</p>
          <p><strong className="text-primary">Reference Strength:</strong> Controls how closely the AI aligns with your specific technical traits</p>
        </div>
      </div>

      {/* Mode */}
      <div>
        <label htmlFor="mode" className="block text-sm font-medium text-foreground mb-2">
          Mode
          <span className="block text-xs text-muted-foreground mt-1">Primary architectural blueprint for the AI</span>
        </label>
        <select
          id="mode"
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="w-full bg-input border border-input rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
          disabled={isGenerating}
        >
          {MODES.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <div className="mt-2 text-xs text-muted-foreground bg-secondary rounded-lg p-3 border border-input/50">
          {mode === 'Hit Song (Vocal)' && (
            <p><strong className="text-primary">Vocal-centric:</strong> Full lyrics with vocal performance meta-tags and detailed timbre descriptions.</p>
          )}
          {mode === 'Instrumental-Only' && (
            <p><strong className="text-primary">Sonic texture:</strong> Detailed instrumental directions with layering, solos, and instrumentation focus.</p>
          )}
          {mode === 'Film/TV Cue (Underscore)' && (
            <p><strong className="text-primary">Narrative arc:</strong> Act/Build structure with dialogue-safe midrange preservation for sync use.</p>
          )}
        </div>
      </div>

      {/* Genre with Lock */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="genre" className="block text-sm font-medium text-foreground">
            Genre
          </label>
          <button
            onClick={() => setGenreLock(!genreLock)}
            className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition-all ${
              genreLock
                ? 'bg-[#d4a574]/20 text-primary border border-indigo-500/30'
                : 'bg-input text-muted-foreground border border-input hover:border-slate-600'
            }`}
            disabled={isGenerating}
          >
            {genreLock ? <Lock className="w-3 h-3" /> : <LockOpen className="w-3 h-3" />}
            {genreLock ? 'Locked' : 'Unlocked'}
          </button>
        </div>
        <select
          id="genre"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          className="w-full bg-input border border-input rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
          disabled={isGenerating}
        >
          {Object.entries(GENRE_CATEGORIES).map(([category, subGenres]) => (
            <optgroup key={category} label={category}>
              {subGenres.map((subGenre) => (
                <option key={subGenre} value={subGenre}>{subGenre}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {/* Commercial Intent */}
      <div>
        <label htmlFor="commercialIntent" className="block text-sm font-medium text-foreground mb-2">
          Commercial Intent
        </label>
        <select
          id="commercialIntent"
          value={commercialIntent}
          onChange={(e) => setCommercialIntent(e.target.value)}
          className="w-full bg-input border border-input rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
          disabled={isGenerating}
        >
          {COMMERCIAL_INTENTS.map((intent) => (
            <option key={intent} value={intent}>{intent}</option>
          ))}
        </select>
      </div>

      {/* Variation Count Slider */}
      <div>
        <label htmlFor="variationCount" className="block text-sm font-medium text-foreground mb-2">
          Variation Count: <span className="text-primary font-bold">{variationCount}</span>
        </label>
        <input
          type="range"
          id="variationCount"
          min="1"
          max="10"
          value={variationCount}
          onChange={(e) => setVariationCount(Number(e.target.value))}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          disabled={isGenerating}
        />
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>1</span>
          <span>10</span>
        </div>
      </div>

      {/* Variation Focus */}
      <div>
        <label htmlFor="variationFocus" className="block text-sm font-medium text-foreground mb-2">
          Variation Focus
        </label>
        <select
          id="variationFocus"
          value={variationFocus}
          onChange={(e) => setVariationFocus(e.target.value)}
          className="w-full bg-input border border-input rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
          disabled={isGenerating}
        >
          {VARIATION_FOCUS.map((focus) => (
            <option key={focus} value={focus}>{focus}</option>
          ))}
        </select>
      </div>

      {/* Reference Strength */}
      <div>
        <label htmlFor="referenceStrength" className="block text-sm font-medium text-foreground mb-2">
          Reference Strength
        </label>
        <div className="grid grid-cols-3 gap-2">
          {REFERENCE_STRENGTH.map((strength) => (
            <button
              key={strength}
              onClick={() => setReferenceStrength(strength)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                referenceStrength === strength
                  ? 'bg-[#d4a574]/20 text-primary border border-indigo-500/30'
                  : 'bg-input text-muted-foreground border border-input hover:border-slate-600'
              }`}
              disabled={isGenerating}
            >
              {strength}
            </button>
          ))}
        </div>
      </div>

      {/* Song Topic */}
      <div>
        <label htmlFor="songTopic" className="block text-sm font-medium text-foreground mb-2">
          Song Topic <span className="text-muted-foreground">(Optional)</span>
        </label>
        <input
          type="text"
          id="songTopic"
          value={songTopic}
          onChange={(e) => setSongTopic(e.target.value)}
          className="w-full bg-input border border-input rounded-lg px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
          placeholder="e.g. Heartbreak in a neon city"
          disabled={isGenerating}
        />
      </div>

      {/* Hook / Chorus Idea */}
      <div>
        <label htmlFor="hookIdea" className="block text-sm font-medium text-foreground mb-2">
          Hook / Chorus Idea <span className="text-muted-foreground">(Optional)</span>
        </label>
        <input
          type="text"
          id="hookIdea"
          value={hookIdea}
          onChange={(e) => setHookIdea(e.target.value)}
          className="w-full bg-input border border-input rounded-lg px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
          placeholder="Key phrase or melody idea"
          disabled={isGenerating}
        />
      </div>

      {/* Lyrics */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="lyrics" className="block text-sm font-medium text-foreground">
            Lyrics
          </label>
          <button
            type="button"
            onClick={handleGenerateLyrics}
            className="text-xs text-primary hover:text-primary transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isGenerating || isGeneratingLyrics}
          >
            {isGeneratingLyrics ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-3 h-3" />
                Generate Lyrics
              </>
            )}
          </button>
        </div>
        <textarea
          id="lyrics"
          value={lyrics}
          onChange={(e) => setLyrics(e.target.value)}
          className="w-full bg-input border border-input rounded-lg px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all min-h-[100px] resize-none font-mono text-sm"
          placeholder="Paste your lyrics here, or leave empty to generate..."
          disabled={isGenerating}
        />
      </div>

      {/* Advanced Controls */}
      <div className="space-y-4 bg-secondary rounded-lg p-4 border border-input/50">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">⚙️ Advanced Controls</span>
        </div>
        
        <div className="grid grid-cols-4 gap-3">
          {/* Tempo */}
          <div>
            <label htmlFor="tempo" className="block text-xs text-muted-foreground mb-1">
              Tempo (BPM)
            </label>
            <input
              type="text"
              id="tempo"
              value={tempo}
              onChange={(e) => setTempo(e.target.value)}
              className="w-full bg-input border border-input rounded-lg px-3 py-2 text-foreground text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
              placeholder="e.g. 128"
              disabled={isGenerating}
            />
          </div>

          {/* Key */}
          <div>
            <label htmlFor="key" className="block text-xs text-muted-foreground mb-1">
              Key
            </label>
            <input
              type="text"
              id="key"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="w-full bg-input border border-input rounded-lg px-3 py-2 text-foreground text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
              placeholder="e.g. C Minor"
              disabled={isGenerating}
            />
          </div>

          {/* Length */}
          <div>
            <label htmlFor="length" className="block text-xs text-muted-foreground mb-1">
              Length
            </label>
            <select
              id="length"
              value={length}
              onChange={(e) => setLength(e.target.value)}
              className="w-full bg-input border border-input rounded-lg px-3 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
              disabled={isGenerating}
            >
              {LENGTHS.map((len) => (
                <option key={len} value={len}>{len}</option>
              ))}
            </select>
          </div>

          {/* Energy Arc */}
          <div>
            <label htmlFor="energyArc" className="block text-xs text-muted-foreground mb-1">
              Energy Arc
            </label>
            <select
              id="energyArc"
              value={energyArc}
              onChange={(e) => setEnergyArc(e.target.value)}
              className="w-full bg-input border border-input rounded-lg px-3 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
              disabled={isGenerating}
            >
              {ENERGY_ARCS.map((arc) => (
                <option key={arc} value={arc}>{arc}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Vocal Type */}
          <div>
            <label htmlFor="vocalType" className="block text-xs text-muted-foreground mb-1">
              Vocal Type
            </label>
            <select
              id="vocalType"
              value={vocalType}
              onChange={(e) => setVocalType(e.target.value)}
              className="w-full bg-input border border-input rounded-lg px-3 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
              disabled={isGenerating}
            >
              {VOCAL_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* Explicit Content */}
          <div className="flex items-end">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={explicitContent}
                onChange={(e) => setExplicitContent(e.target.checked)}
                className="w-4 h-4 rounded bg-secondary border-input text-primary focus:ring-2 focus:ring-ring focus:ring-offset-0 cursor-pointer"
                disabled={isGenerating}
              />
              <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                Explicit Content
              </span>
            </label>
          </div>
        </div>

        {/* Musical Mode */}
        <div>
          <label htmlFor="musicalMode" className="block text-xs text-muted-foreground mb-1">
            Musical Mode
          </label>
          <select
            id="musicalMode"
            value={musicalMode}
            onChange={(e) => setMusicalMode(e.target.value)}
            className="w-full bg-input border border-input rounded-lg px-3 py-2 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
            disabled={isGenerating}
          >
            {MUSICAL_MODES.map((mode) => (
              <option key={mode} value={mode}>{mode}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Safety Toggles */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-foreground">Safety Toggles</h3>
        <div className="space-y-2">
          {[
            { label: 'Artifact-Safe', checked: artifactSafe, onChange: setArtifactSafe },
            { label: 'Stem-Safe', checked: stemSafe, onChange: setStemSafe },
            { label: 'Dialogue-Safe', checked: dialogueSafe, onChange: setDialogueSafe },
          ].map((toggle) => (
            <label key={toggle.label} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={toggle.checked}
                onChange={(e) => toggle.onChange(e.target.checked)}
                className="w-5 h-5 rounded bg-secondary border-input text-primary focus:ring-2 focus:ring-ring focus:ring-offset-0 cursor-pointer"
                disabled={isGenerating}
              />
              <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                {toggle.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerate}
        disabled={isGenerating || !rawIdea.trim()}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-4 rounded-lg transition-all shadow-lg shadow-[#d4a574]/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Generate Prompt
          </>
        )}
      </button>
    </div>
  );
}
