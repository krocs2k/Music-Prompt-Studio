/**
 * MUSIC PROMPT TAGS REFERENCE LIBRARY
 * 
 * This file contains comprehensive tag vocabularies for creating music prompts.
 * These tags can be combined to create hybrid musical concepts.
 * 
 * DO NOT send this data with generation requests - it's for UI/documentation only.
 * The LLM already understands these musical terms through its training.
 */

export const MOOD_TAGS = [
  // Positive
  'happy', 'joyful', 'uplifting', 'hopeful', 'bright', 'warm', 'optimistic', 'content', 'peaceful', 'playful',
  
  // Calm/Reflective
  'calm', 'reflective', 'steady', 'grounded', 'intimate', 'thoughtful', 'contemplative',
  
  // Melancholic
  'sad', 'melancholic', 'somber', 'dark', 'moody', 'heavy', 'tense', 'brooding',
  
  // Gentle/Subtle
  'subtle', 'gentle', 'restrained', 'soft', 'delicate', 'fragile', 'understated',
  
  // Emotional/Expressive
  'emotional', 'expressive', 'yearning', 'longing', 'heartfelt', 'aching',
  
  // Powerful/Intense
  'powerful', 'intense', 'dramatic', 'passionate', 'explosive', 'overwhelming',
  
  // Vulnerable
  'raw', 'vulnerable', 'tender', 'honest', 'personal', 'close', 'breathy',
  
  // Grief/Pain
  'heartbroken', 'grieving', 'wounded', 'hurting', 'broken', 'mourning', 'regretful', 'remorseful',
  
  // Healing/Recovery
  'forgiving', 'healing', 'recovering', 'resilient', 'empowering', 'redeemed', 'uplifted', 'triumphant', 'renewed', 'resolved',
  
  // Freedom
  'free', 'liberated',
  
  // Anxiety/Tension
  'uneasy', 'anxious', 'fearful', 'ominous', 'foreboding', 'suspenseful', 'threatening', 'unsettling', 'nervous',
  
  // Confidence
  'confident', 'bold', 'defiant', 'commanding', 'dominant', 'assertive', 'fearless', 'unstoppable', 'victorious',
  
  // Romance
  'romantic', 'loving', 'sensual', 'affectionate', 'warmhearted', 'devoted',
  
  // Nostalgia
  'nostalgic', 'bittersweet', 'wistful', 'reminiscent',
  
  // Mystical
  'mysterious', 'dreamlike', 'ethereal', 'otherworldly', 'surreal', 'floating', 'magical', 'celestial', 'spiritual',
  
  // Aggressive
  'aggressive', 'angry', 'hostile', 'gritty', 'ferocious', 'menacing',
  
  // Progression
  'building', 'evolving', 'growing', 'escalating', 'descending', 'resolving', 'breaking', 'rising',
  
  // Hybrid (Pre-combined)
  'quietly hopeful', 'softly emotional', 'restrained but intense', 'gentle and vulnerable', 'raw and confessional', 'dark yet hopeful'
] as const;

export const STRUCTURE_TAGS = [
  'Intro', 'Verse', 'Pre-Chorus', 'Chorus', 'Bridge', 'Outro',
  'Hook', 'Refrain', 'Breakdown', 'Drop', 'Coda', 'Interlude', 'Post-Chorus',
  'Instrumental Solo', 'Middle Eight'
] as const;

export const INSTRUMENT_CATEGORIES = {
  DRUMS: ['Acoustic Drums', 'Electronic Drums', 'Hand Percussion', 'Drum Machine', 'Timpani', 'Snare Drum', 'Bass Drum'],
  GUITARS: ['Acoustic Guitar', 'Electric Guitar', 'Bass Guitar', 'Classical Guitar', 'Slide Guitar', 'Steel Guitar', '12-String Guitar'],
  KEYBOARDS: ['Piano', 'Synthesizer', 'Organ', 'Harpsichord', 'Accordion', 'Electric Piano'],
  STRINGS: ['Violin', 'Cello', 'Double Bass', 'Harp', 'Viola', 'Mandolin'],
  WOODWINDS: ['Flute', 'Clarinet', 'Saxophone', 'Oboe', 'Bassoon'],
  BRASS: ['Trumpet', 'Trombone', 'French Horn', 'Tuba'],
  WORLD: ['Banjo', 'Sitar', 'Ukulele', 'Dobro', 'Harmonica', 'Didgeridoo', 'Bagpipes', 'Pan Flute', 'Recorder'],
  PERCUSSION: ['Cajón', 'Djembe', 'Tabla', 'Steel Drums', 'Marimba'],
  ELECTRONIC: ['Theremin'],
  OTHER: ['Zither', 'Ocarina', 'Kalimba']
} as const;

export const TEMPO_DESCRIPTORS = {
  SLOW: [
    { name: 'Largo', bpm: '40-60', description: 'Very slow' },
    { name: 'Larghetto', bpm: '60-66', description: 'Slightly faster than Largo' },
    { name: 'Adagio', bpm: '66-76', description: 'Slow' }
  ],
  MODERATE: [
    { name: 'Andante', bpm: '76-108', description: 'Walking pace' },
    { name: 'Moderato', bpm: '108-120', description: 'Moderate speed' },
    { name: 'Allegretto', bpm: '112-120', description: 'Moderately fast' }
  ],
  FAST: [
    { name: 'Allegro', bpm: '120-168', description: 'Fast' },
    { name: 'Vivace', bpm: '140-176', description: 'Lively and fast' },
    { name: 'Presto', bpm: '168-200', description: 'Very fast' },
    { name: 'Prestissimo', bpm: '200+', description: 'Extremely fast' }
  ],
  DYNAMIC: [
    { name: 'Accelerando', description: 'Gradually speeding up' },
    { name: 'Ritardando', description: 'Gradually slowing down' },
    { name: 'Rallentando', description: 'Broadening' },
    { name: 'Rubato', description: 'Flexible tempo for expression' },
    { name: 'A Tempo', description: 'Return to original tempo' },
    { name: 'Molto Allegro', description: 'Very fast' },
    { name: 'Poco a Poco', description: 'Little by little (gradual change)' }
  ]
} as const;

export const VOCAL_STYLES = [
  'A Cappella', 'Alto', 'Baritone', 'Bass', 'Belt', 'Countertenor', 'Croon',
  'Falsetto', 'Growl', 'Harmonized', 'Melisma', 'Rap', 'Scream',
  'Soprano', 'Tenor', 'Vibrato', 'Whisper', 'Yodel',
  'Head Voice', 'Chest Voice', 'Subharmonics', 'Vocal Fry', 'Beatboxing'
] as const;

export const CHARACTER_VOICES = [
  'Announcer', 'Female narrator', 'Man', 'Woman', 'Boy', 'Girl', 'Reporter'
] as const;

// Helper functions to get all instruments as flat array
export function getAllInstruments(): string[] {
  return Object.values(INSTRUMENT_CATEGORIES).flat();
}

// Helper to get all tempo names
export function getAllTempoNames(): string[] {
  const slow = TEMPO_DESCRIPTORS.SLOW.map(t => t.name);
  const moderate = TEMPO_DESCRIPTORS.MODERATE.map(t => t.name);
  const fast = TEMPO_DESCRIPTORS.FAST.map(t => t.name);
  const dynamic = TEMPO_DESCRIPTORS.DYNAMIC.map(t => t.name);
  return [...slow, ...moderate, ...fast, ...dynamic];
}

// Example combinations for documentation
export const COMBINATION_EXAMPLES = {
  mood: [
    'dark yet hopeful, building',
    'intimate, vulnerable, softly emotional',
    'aggressive, confident, unstoppable'
  ],
  instruments: [
    'Acoustic Guitar, Cello, Hand Percussion',
    'Synthesizer, Violin, Electronic Drums',
    'Piano, Saxophone, Double Bass, Acoustic Drums',
    'Electric Guitar, Sitar, Tabla'
  ],
  tempo: [
    'Andante with Rubato expressions',
    'Allegro, Accelerando into Presto finale',
    'Adagio, Poco a Poco building momentum'
  ],
  vocals: [
    'Falsetto with Vibrato flourishes, Harmonized backing vocals',
    'Belt verses transitioning to Whisper bridge',
    'Rap verses with Harmonized sung chorus'
  ],
  sections: [
    '[Intro: atmospheric pad swell] [Verse: stripped-back acoustic]',
    '[Breakdown: minimal drums only] [Drop: heavy bass entrance]',
    '[Bridge: key change elevation] [Instrumental Solo: guitar lead]'
  ]
} as const;

// Type exports for TypeScript consumers
export type MoodTag = typeof MOOD_TAGS[number];
export type StructureTag = typeof STRUCTURE_TAGS[number];
export type VocalStyle = typeof VOCAL_STYLES[number];
export type CharacterVoice = typeof CHARACTER_VOICES[number];
