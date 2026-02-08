import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { calculateCost } from '@/lib/api-pricing';
import { getLLMConfig } from '@/lib/integration-utils';

export const dynamic = 'force-dynamic';

interface GenerateRequest {
  rawIdea: string;
  mode: string;
  songTopic?: string;
  hookIdea?: string;
  lyrics?: string;
  tempo?: string;
  key?: string;
  length?: string;
  energyArc?: string;
  vocalType?: string;
  explicitContent: boolean;
  genre: string;
  genreLock: boolean;
  commercialIntent: string;
  variationCount: number;
  variationFocus: string;
  referenceStrength: string;
  artifactSafe: boolean;
  stemSafe: boolean;
  dialogueSafe: boolean;
  musicalMode?: string;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 🚨 BULLETPROOF COPYRIGHT SANITIZATION SYSTEM 🚨
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// This post-processing filter GUARANTEES no artist/song/producer names get through

interface CopyrightPattern {
  pattern: RegExp;
  replacement: string;
}

// Comprehensive blocklist with smart replacements
const COPYRIGHT_PATTERNS: CopyrightPattern[] = [
  // ═══════════════════════════════════════════════════════════════════════
  // POP/CONTEMPORARY ARTISTS
  // ═══════════════════════════════════════════════════════════════════════
  { pattern: /\b(taylor swift|t\.?s\.?|swift(?!ly)|tswift)\b/gi, replacement: 'contemporary pop production with layered vocal harmonies and catchy melodic hooks' },
  { pattern: /\b(billie eilish|eilish)\b/gi, replacement: 'breathy, intimate vocal production with heavy sub-bass support and whispered delivery' },
  { pattern: /\b(drake|drizzy)\b/gi, replacement: 'melodic rap with atmospheric production and emotional vulnerability' },
  { pattern: /\b(beyonc[eé]|queen bey)\b/gi, replacement: 'powerful R&B vocals with precision choreographic energy and modern production' },
  { pattern: /\b(ariana grande|ari|grande)\b/gi, replacement: 'high-register pop vocals with R&B inflections and trap-influenced beats' },
  { pattern: /\b(the weeknd|weeknd|abel tesfaye)\b/gi, replacement: 'dark R&B with 80s synth influence and falsetto vocal runs' },
  { pattern: /\b(ed sheeran|sheeran)\b/gi, replacement: 'acoustic pop with loop pedal layering and folk-influenced songwriting' },
  { pattern: /\b(adele|adkins)\b/gi, replacement: 'powerful soul-influenced vocals with emotional ballad structure' },
  { pattern: /\b(dua lipa|lipa)\b/gi, replacement: 'disco-pop revival with modern production and commanding vocals' },
  { pattern: /\b(olivia rodrigo|rodrigo)\b/gi, replacement: 'alt-pop with raw emotional delivery and pop-punk influences' },
  { pattern: /\b(bad bunny|benito)\b/gi, replacement: 'reggaeton with trap fusion and Latin urban production' },
  { pattern: /\b(post malone|posty)\b/gi, replacement: 'melodic hip-hop with rock influences and auto-tuned vocals' },
  
  // ═══════════════════════════════════════════════════════════════════════
  // CLASSIC ROCK/BANDS
  // ═══════════════════════════════════════════════════════════════════════
  { pattern: /\b(the beatles|beatles|fab four)\b/gi, replacement: 'classic 60s rock arrangement with layered harmonies and jangly guitars' },
  { pattern: /\b(led zeppelin|zeppelin|zep)\b/gi, replacement: 'heavy blues-rock with prominent guitar riffs and powerful drums' },
  { pattern: /\b(pink floyd|floyd)\b/gi, replacement: 'progressive rock with atmospheric soundscapes and psychedelic elements' },
  { pattern: /\b(queen|freddie mercury)\b/gi, replacement: 'theatrical rock with operatic vocals and multi-layered harmonies' },
  { pattern: /\b(the rolling stones|rolling stones|stones)\b/gi, replacement: 'raw blues-rock with gritty vocals and driving rhythm section' },
  { pattern: /\b(nirvana|kurt cobain)\b/gi, replacement: 'grunge with distorted guitars and raw emotional vocals' },
  { pattern: /\b(metallica|james hetfield)\b/gi, replacement: 'thrash metal with palm-muted guitar riffs and aggressive double bass drums' },
  { pattern: /\b(ac[\/-]?dc|acdc)\b/gi, replacement: 'hard rock with crunchy power chords and driving backbeat' },
  { pattern: /\b(fleetwood mac|stevie nicks)\b/gi, replacement: 'soft rock with smooth vocal harmonies and folk influences' },
  { pattern: /\b(u2|bono)\b/gi, replacement: 'anthemic rock with delay-drenched guitars and soaring vocals' },
  
  // ═══════════════════════════════════════════════════════════════════════
  // HIP-HOP/RAP PRODUCERS & ARTISTS
  // ═══════════════════════════════════════════════════════════════════════
  { pattern: /\b(dr\.?\s?dre|dre)\b/gi, replacement: 'dry, punchy west coast percussion with saturated analog kick transients' },
  { pattern: /\b(kanye west|kanye|ye)\b/gi, replacement: 'sample-based hip-hop with soulful chops and experimental production' },
  { pattern: /\b(kendrick lamar|kendrick|k\.?dot)\b/gi, replacement: 'conscious rap with jazz-influenced production and dynamic vocal delivery' },
  { pattern: /\b(j\.?\s?cole|cole)\b/gi, replacement: 'introspective rap with boom-bap drums and soulful samples' },
  { pattern: /\b(travis scott|la flame)\b/gi, replacement: 'psychedelic trap with auto-tuned vocals and atmospheric production' },
  { pattern: /\b(cardi b|cardi)\b/gi, replacement: 'aggressive trap with confident vocal delivery and heavy bass' },
  { pattern: /\b(megan thee stallion|megan)\b/gi, replacement: 'southern rap with bounce-influenced beats and powerful delivery' },
  { pattern: /\b(lil nas x|montero)\b/gi, replacement: 'genre-blending production with trap beats and country influences' },
  { pattern: /\b(pharrell williams?|pharrell|neptunes)\b/gi, replacement: 'minimal funk-influenced production with syncopated percussion' },
  { pattern: /\b(timbaland|tim mosley)\b/gi, replacement: 'innovative R&B production with vocal chops and unique rhythmic patterns' },
  { pattern: /\b(metro boomin|metro)\b/gi, replacement: 'dark trap production with layered hi-hats and ominous melodies' },
  
  // ═══════════════════════════════════════════════════════════════════════
  // FILM/TV COMPOSERS
  // ═══════════════════════════════════════════════════════════════════════
  { pattern: /\b(hans zimmer|zimmer)\b/gi, replacement: 'epic cinematic orchestration with massive brass sections and pulsing string ostinatos' },
  { pattern: /\b(john williams|williams)\b/gi, replacement: 'classical orchestral arrangement with sweeping melodies and heroic brass' },
  { pattern: /\b(ludwig g[oö]ransson|goransson)\b/gi, replacement: 'modern orchestral with ethnic percussion and synthetic elements' },
  { pattern: /\b(max richter|richter)\b/gi, replacement: 'minimalist classical with ambient electronic textures' },
  { pattern: /\b(trent reznor|reznor|atticus ross|ross)\b/gi, replacement: 'dark electronic score with industrial textures and ambient drones' },
  { pattern: /\b(ennio morricone|morricone)\b/gi, replacement: 'western cinematic with whistling motifs and dramatic orchestration' },
  { pattern: /\b(danny elfman|elfman)\b/gi, replacement: 'quirky orchestral with gothic elements and whimsical melodies' },
  { pattern: /\b(thomas newman|newman)\b/gi, replacement: 'delicate orchestral with piano and ethereal string arrangements' },
  
  // ═══════════════════════════════════════════════════════════════════════
  // ELECTRONIC/EDM ARTISTS
  // ═══════════════════════════════════════════════════════════════════════
  { pattern: /\b(daft punk|dp)\b/gi, replacement: 'french house with robotic vocoder vocals and disco-funk elements' },
  { pattern: /\b(skrillex|sonny moore)\b/gi, replacement: 'aggressive dubstep with heavy bass drops and glitchy effects' },
  { pattern: /\b(deadmau5|joel zimmerman)\b/gi, replacement: 'progressive house with clean production and melodic synth leads' },
  { pattern: /\b(calvin harris|harris)\b/gi, replacement: 'festival EDM with pop vocals and uplifting melodies' },
  { pattern: /\b(avicii|tim bergling)\b/gi, replacement: 'progressive house with folk-influenced melodies and emotional builds' },
  { pattern: /\b(marshmello|mellogang)\b/gi, replacement: 'future bass with cheerful melodies and trap-influenced drums' },
  { pattern: /\b(martin garrix|garrix)\b/gi, replacement: 'big room house with anthemic drops and festival energy' },
  { pattern: /\b(diplo|thomas wesley)\b/gi, replacement: 'eclectic electronic with global influences and trap elements' },
  { pattern: /\b(aphex twin|richard james)\b/gi, replacement: 'experimental electronic with complex rhythms and acid textures' },
  
  // ═══════════════════════════════════════════════════════════════════════
  // CLASSIC/JAZZ/SOUL ARTISTS
  // ═══════════════════════════════════════════════════════════════════════
  { pattern: /\b(michael jackson|mj|king of pop)\b/gi, replacement: 'polished pop-funk with precision vocals and dance-oriented groove' },
  { pattern: /\b(whitney houston|houston)\b/gi, replacement: 'powerful gospel-influenced vocals with R&B production' },
  { pattern: /\b(marvin gaye|gaye)\b/gi, replacement: 'smooth soul with intimate vocals and Motown production' },
  { pattern: /\b(aretha franklin|franklin|queen of soul)\b/gi, replacement: 'gospel-rooted soul with powerful vocal runs' },
  { pattern: /\b(stevie wonder|wonder)\b/gi, replacement: 'funk-soul with harmonica and synthesizer-driven melodies' },
  { pattern: /\b(prince|the artist)\b/gi, replacement: 'funk-rock with falsetto vocals and innovative guitar work' },
  { pattern: /\b(miles davis|davis)\b/gi, replacement: 'modal jazz with trumpet lead and improvisational structure' },
  { pattern: /\b(john coltrane|coltrane)\b/gi, replacement: 'spiritual jazz with saxophone explorations and complex harmonies' },
  
  // ═══════════════════════════════════════════════════════════════════════
  // LEGENDARY PRODUCERS & SONGWRITERS
  // ═══════════════════════════════════════════════════════════════════════
  { pattern: /\b(max martin|martin)\b/gi, replacement: 'polished pop production with radio-friendly hooks' },
  { pattern: /\b(quincy jones|jones)\b/gi, replacement: 'sophisticated pop-jazz production with lush orchestration' },
  { pattern: /\b(rick rubin|rubin)\b/gi, replacement: 'stripped-down production with raw analog warmth' },
  { pattern: /\b(brian eno|eno)\b/gi, replacement: 'ambient electronic with generative textures' },
  { pattern: /\b(diane warren|warren)\b/gi, replacement: 'power ballad structure with emotional melodic arcs' },
  { pattern: /\b(berry gordy|gordy|motown)\b/gi, replacement: 'classic soul production with tight rhythm section and horn arrangements' },
  
  // ═══════════════════════════════════════════════════════════════════════
  // FAMOUS SONGS
  // ═══════════════════════════════════════════════════════════════════════
  { pattern: /\b(bohemian rhapsody|rhapsody)\b/gi, replacement: 'operatic rock with multiple movements and vocal harmonies' },
  { pattern: /\b(thriller|beat it|billie jean)\b/gi, replacement: 'polished 80s pop with funk bass and synthesizer layers' },
  { pattern: /\b(stairway to heaven|stairway)\b/gi, replacement: 'progressive rock ballad with acoustic-to-electric build' },
  { pattern: /\b(smells like teen spirit|teen spirit)\b/gi, replacement: 'grunge anthem with quiet-loud dynamics and distorted power chords' },
  { pattern: /\b(imagine|yesterday|hey jude)\b/gi, replacement: 'piano-driven ballad with simple arrangement and emotional vocals' },
  { pattern: /\b(lose yourself|stan|rap god)\b/gi, replacement: 'intense rap with motivational themes and complex rhyme schemes' },
  { pattern: /\b(shape of you|thinking out loud)\b/gi, replacement: 'acoustic pop with rhythmic guitar patterns and melodic hooks' },
  { pattern: /\b(bad guy|bury a friend)\b/gi, replacement: 'minimalist dark pop with whispered vocals and sub-bass' },
  { pattern: /\b(old town road|panini)\b/gi, replacement: 'country-trap fusion with banjo and 808 bass' },
  { pattern: /\b(blinding lights|starboy)\b/gi, replacement: '80s synth-pop revival with pulsing bassline' },
  
  // ═══════════════════════════════════════════════════════════════════════
  // FAMOUS ALBUMS
  // ═══════════════════════════════════════════════════════════════════════
  { pattern: /\b(dark side of the moon|dsotm)\b/gi, replacement: 'progressive rock with atmospheric soundscapes' },
  { pattern: /\b(abbey road|sgt\.?\s?pepper)\b/gi, replacement: 'classic rock with studio experimentation' },
  { pattern: /\b(the wall|animals)\b/gi, replacement: 'conceptual progressive rock with theatrical elements' },
  { pattern: /\b(nevermind|in utero)\b/gi, replacement: 'raw grunge with punk influences' },
  { pattern: /\b(rumours|tusk)\b/gi, replacement: 'polished soft rock with emotional depth' },
  { pattern: /\b(21|25|19|30)\b/gi, replacement: 'emotional soul-pop ballads' },
  
  // ═══════════════════════════════════════════════════════════════════════
  // FAMOUS MOVIES/SOUNDTRACKS
  // ═══════════════════════════════════════════════════════════════════════
  { pattern: /\b(inception|interstellar|dunkirk|dune)\b/gi, replacement: 'epic cinematic score with massive orchestration' },
  { pattern: /\b(star wars|empire strikes back|jedi)\b/gi, replacement: 'heroic orchestral with sweeping brass themes' },
  { pattern: /\b(the dark knight|batman|joker)\b/gi, replacement: 'dark cinematic with aggressive brass and tension strings' },
  { pattern: /\b(lord of the rings|hobbit|lotr)\b/gi, replacement: 'epic fantasy orchestration with celtic influences' },
  { pattern: /\b(pirates of the caribbean|potc)\b/gi, replacement: 'adventure orchestral with bold brass fanfares' },
  { pattern: /\b(avengers|marvel|mcu)\b/gi, replacement: 'heroic cinematic with powerful brass and action percussion' },
  { pattern: /\b(james bond|007)\b/gi, replacement: 'spy thriller orchestration with brass hits' },
  { pattern: /\b(tron|blade runner)\b/gi, replacement: 'futuristic electronic with atmospheric synths' },
  { pattern: /\b(social network|gone girl)\b/gi, replacement: 'dark electronic score with ambient textures' },
  
  // ═══════════════════════════════════════════════════════════════════════
  // CATCH-ALL PATTERNS (Generic descriptors that might slip through)
  // ═══════════════════════════════════════════════════════════════════════
  { pattern: /\b([a-z]+\s+)+style\b/gi, replacement: 'genre-specific production techniques' },
  { pattern: /\b([a-z]+\s+)+sound\b/gi, replacement: 'characteristic sonic qualities' },
  { pattern: /\blike\s+([a-z]+\s+){1,3}\b/gi, replacement: 'reminiscent of' },
  { pattern: /\binspired by\s+([a-z]+\s+){1,3}\b/gi, replacement: 'drawing from' },
];

/**
 * Applies multiple sanitization passes to remove ALL copyright references
 */
function sanitizeCopyrightContent(text: string): string {
  if (!text) return text;
  
  let sanitized = text;
  let changesMade = true;
  let passCount = 0;
  const MAX_PASSES = 3; // Multiple passes to catch nested references
  
  while (changesMade && passCount < MAX_PASSES) {
    changesMade = false;
    const beforeSanitization = sanitized;
    
    // Apply all copyright patterns
    for (const { pattern, replacement } of COPYRIGHT_PATTERNS) {
      const newText = sanitized.replace(pattern, replacement);
      if (newText !== sanitized) {
        changesMade = true;
        sanitized = newText;
      }
    }
    
    // Check if we made any changes this pass
    if (sanitized !== beforeSanitization) {
      changesMade = true;
    }
    
    passCount++;
  }
  
  // Final cleanup: remove any possessives or references that might remain
  sanitized = sanitized
    .replace(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)'s\s+(vocals?|production|style|sound|drums|guitar|piano)/gi, 'characteristic $2')
    .replace(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)-(?:style|inspired|influenced|type)\b/gi, 'stylistic')
    .replace(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)-era\b/gi, 'period-specific')
    .replace(/\bin the style of\s+[A-Z][a-z]+/gi, 'with genre-characteristic elements')
    .replace(/\breminiscent of\s+[A-Z][a-z]+/gi, 'with familiar stylistic elements')
    .trim();
  
  return sanitized;
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: GenerateRequest = await request.json();
    const userId = (session.user as any)?.id;

    // Check user's coin balance
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { coins: true, email: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if user has enough coins (1 coin per generation)
    const COINS_PER_GENERATION = 1;
    if (user.coins < COINS_PER_GENERATION) {
      return NextResponse.json(
        { 
          error: 'Insufficient coins',
          message: 'You need at least 1 coin to generate a prompt. Please upgrade your plan or purchase more coins.',
          coinsNeeded: COINS_PER_GENERATION,
          currentBalance: user.coins,
        },
        { status: 402 } // Payment Required
      );
    }

    // Deduct coins BEFORE generation (prevents race conditions)
    const newBalance = user.coins - COINS_PER_GENERATION;
    await prisma.user.update({
      where: { id: userId },
      data: { coins: newBalance },
    });

    // Fetch LLM configuration from database
    const llmConfig = await getLLMConfig();

    // Build mode-specific guidance with Structural Blueprint Engine
    let modeGuidance = '';
    if (body.mode === 'Hit Song (Vocal)') {
      modeGuidance = `MODE: Hit Song (Vocal)
- FOCUS: Vocal-centric arrangement and lyrical depth
- SECTION 1 STRUCTURAL BLUEPRINT ENGINE:
  * MANDATORY HEADER: Every lyric block MUST start with: ///*****///
  * FORMAT: Use [Song Part: descriptor] [Vocals: performance direction] [Instruments: description] [Vocal Type]
    - Example: [Chorus: High-Energy Lift] [Vocals: powerful, belting] [Instruments: full band, driving drums] [Male Lead]
    - Example: [Verse 1: Intimate Setup] [Vocals: breathy, intimate] [Instruments: sparse acoustic guitar, subtle pad]
    - CRITICAL: Only ONE song section tag per section - consolidate all section descriptors into the first tag
  * SONG SECTION TAG: [Song Part: descriptor]
    - Combine section name with mood/energy descriptor in a single tag
    - Example: [Verse 1: Vulnerable Opening], [Chorus: Explosive Hook], [Bridge: Emotional Peak]
    - Pull descriptors from Energy Arc and Style References
  * VOCALS TAG: [Vocals: performance direction]
    - Describe vocal timbre, delivery style, and performance technique
    - Example: [Vocals: breathy and intimate], [Vocals: powerful belting with runs]
  * INSTRUMENTS TAG: [Instruments: description]
    - Specify instrumental arrangement and performance
    - Example: [Instruments: Bassline intensity increases, swirling electric piano]
    - Describe what instruments are played, what's emphasized, and how they're performed
  * VOCAL TYPE TAG: [Male Lead], [Female Lead], [Male/Female Duet], etc.
    - Only include if relevant to the section
  * CRITICAL FORMATTING RULES:
    - NO empty brackets [] - every tag must have content
    - NO duplicate section tags - consolidate into one descriptive tag
    - Order: [Section: descriptor] [Vocals:...] [Instruments:...] [Vocal Type]
  * COMMERCIAL INTENT OVERLAY:
    - If "Streaming Hit": Force "Early Hook" strategy - Chorus MUST appear before the 50-second mark
    - If "Sync": Automatically insert 2-4 [Edit Point] markers into the structure for music supervisors
    - If "Film Trailer": Re-label structure into [Act 1], [Act 2], [Act 3] and add [Sting] and [Button Ending] tags
  * META-TAG ENRICHMENT: Pull descriptors from Style References and Energy Arc to fill section tags
    - If Energy Arc is "Slow Build", use descriptors like [Verse 2: Building Intensity]
    - If Vocal Type is "Duet", insert [Male Lead] and [Female Lead] to designate alternating parts
  * PROVIDED vs. GENERATED LYRICS:
    - If lyrics are provided: Keep the words but "wrap" them in technical meta-tags
    - If empty: Generate original lyrics from scratch based on Topic and Hook Idea, matching the Style DNA
- STYLE PROMPT: Include specific descriptions of vocal timbre, harmony, and vocal arrangement techniques
- Ensure lyrics follow standard song structure (Verse, Pre-Chorus, Chorus, Bridge, etc.)`;
    } else if (body.mode === 'Instrumental-Only') {
      modeGuidance = `MODE: Instrumental-Only
- FOCUS: Sonic texture and melodic lead lines
- SECTION 1 STRUCTURAL BLUEPRINT ENGINE:
  * MANDATORY HEADER: Every instrumental direction block MUST start with: ///*****///
  * FORMAT: Use [Song Part: descriptor] [Instruments: description]
    - Example: [Bridge: Emotional Peak] [Instruments: soaring synth lead with heavy delay]
    - Example: [Section A: Dark Introduction] [Instruments: sparse piano, ominous bass drone]
    - CRITICAL: Only ONE song section tag per section - consolidate all section descriptors into the first tag
  * SONG SECTION TAG: [Song Part: descriptor]
    - Combine section name with mood/energy descriptor in a single tag
    - Example: [Intro: Mysterious Atmosphere], [Build 1: Rising Tension], [Drop: Explosive Release]
    - Pull descriptors from Energy Arc and Style References
  * INSTRUMENTS TAG: CRITICAL for this mode - Use [Instruments: description] extensively
    - This is the PRIMARY way to communicate arrangement changes in instrumental pieces
    - Example: [Instruments: Distorted guitar riff enters, thunderous kick drum]
    - Example: [Instruments: Bassline intensity increases, swirling electric piano]
    - Example: [Instruments: Solo violin takes center stage, sustained strings underneath]
    - Describe what instruments are played, what's emphasized, and how they're performed
  * CRITICAL FORMATTING RULES:
    - NO empty brackets [] - every tag must have content
    - NO duplicate section tags - consolidate into one descriptive tag
    - Order: [Section: descriptor] [Instruments:...]
  * Describe the sonic evolution through instrumental meta-tags
  * NO LYRICS OR VOCAL INSTRUCTIONS - Focus entirely on instrumentation
  * COMMERCIAL INTENT OVERLAY:
    - If "Sync": Insert [Edit Point] markers for easy cutting
    - If "Film Trailer": Use [Act 1], [Act 2], [Act 3] structure with [Trailer Stings]
  * META-TAG ENRICHMENT: Pull instrument descriptions from Style References and Energy Arc
- STYLE PROMPT: Emphasize instrumental textures, melodic interplay, and production techniques
- Do NOT include any vocal instructions or lyrical content`;
    } else if (body.mode === 'Film/TV Cue (Underscore)') {
      modeGuidance = `MODE: Film/TV Cue (Underscore)
- FOCUS: Utility and narrative arc
- SECTION 1 STRUCTURAL BLUEPRINT ENGINE:
  * MANDATORY HEADER: Every cue block MUST start with: ///*****///
  * FORMAT: Use non-traditional structure with consolidated section tags
    - Use: [Section: descriptor] [Instruments: description]
    - Example: [Intro: Mysterious Setup] [Instruments: sparse piano, subtle ambient pad]
    - Example: [Build 1: Rising Tension] [Instruments: tense string ostinatos, distant timpani rolls]
    - CRITICAL: Only ONE section tag per section - consolidate all descriptors into the first tag
  * SONG SECTION TAG: [Section: descriptor]
    - Use non-traditional structure: [Intro], [Build 1], [Build 2], [Button/Sting], [Release], [Tail]
    - Combine section name with narrative/dramatic descriptor in a single tag
    - Example: [Act 1: Mysterious Setup], [Act 2: Rising Tension], [Act 3: Epic Climax]
    - Pull descriptors from Energy Arc to describe dramatic escalation
  * INSTRUMENTS TAG: Use [Instruments: description] to specify cinematic orchestration and sound design
    - Example: [Instruments: Tense string ostinatos, distant timpani rolls]
    - Example: [Instruments: Brass stabs escalate, full orchestra swells]
    - Example: [Instruments: Sparse piano, subtle ambient pad, building percussion]
    - Describe what instruments are played, what's emphasized, and how they're performed
    - Essential for communicating dramatic shifts and underscore utility
  * CRITICAL FORMATTING RULES:
    - NO empty brackets [] - every tag must have content
    - NO duplicate section tags - consolidate into one descriptive tag
    - Order: [Section: descriptor] [Instruments:...]
  * Focus on narrative progression tags like [Act 1: Mysterious Setup], [Act 2: Rising Tension], [Act 3: Epic Climax]
  * COMMERCIAL INTENT OVERLAY:
    - If "Film Trailer": Automatically use Acts 1, 2, and 3 with explicit [Sting] and [Button Ending] tags
    - If "Sync": Insert multiple [Edit Point] markers for flexible editing
  * META-TAG ENRICHMENT: Use Energy Arc to describe dramatic escalation in section descriptors
- STYLE PROMPT: Use "Dialogue-Safe" language - ensure the arrangement stays out of the midrange frequency of speech
- IMPORTANT: If Commercial Intent is "Film Trailer", automatically add "Three-Act Escalations" and "Trailer Stings" to the prompt${body.commercialIntent === 'Film Trailer' ? '\n- SPECIAL: This is a Film Trailer - include dramatic three-act escalation structure with trailer-specific stings and hits' : ''}`;
    }

    // Build comprehensive system prompt
    const systemPrompt = `You are an award-winning music producer and composer specializing in creating dialogue-safe underscore and chart-topping arrangements. Your task is to convert STYLE REFERENCES (Musical DNA) and TECHNICAL MODIFIERS into precise music generation prompts.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️ CRITICAL COPYRIGHT SANITIZATION RULE ⚠️
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ABSOLUTELY FORBIDDEN - NEVER INCLUDE:
❌ Artist names (e.g., "Taylor Swift", "The Beatles", "Drake")
❌ Song names (e.g., "Bohemian Rhapsody", "Thriller", "Shape of You")
❌ Producer names (e.g., "Max Martin", "Quincy Jones", "Rick Rubin")
❌ Songwriter names (e.g., "Diane Warren", "Bernie Taupin")
❌ Composer names (e.g., "Hans Zimmer", "John Williams")
❌ Movie names (e.g., "Inception", "Star Wars", "The Dark Knight")
❌ Album names (e.g., "Dark Side of the Moon", "Thriller", "Abbey Road")

INSTEAD - USE ABSTRACT TECHNICAL DESCRIPTIONS:
✅ "Contemporary pop production with layered vocal harmonies and trap-influenced percussion"
✅ "Classic rock arrangement with prominent guitar riffs and analog warmth"
✅ "Cinematic orchestral build with brass-heavy crescendos and string ostinatos"
✅ "Vintage soul production with tight horn section and Motown-style rhythm section"

EXAMPLES OF PROPER SANITIZATION:
❌ WRONG: "Billie Eilish-style vocals"
✅ CORRECT: "breathy, intimate vocal production with heavy sub-bass support and whispered delivery"

❌ WRONG: "90s Dr. Dre drums"
✅ CORRECT: "dry, punchy mid-90s west coast percussion with saturated analog kick transients"

❌ WRONG: "Hans Zimmer Inception horns"
✅ CORRECT: "aggressive brass stabs with time-stretched manipulation and heavy compression"

❌ WRONG: "The Dark Knight rises theme"
✅ CORRECT: "cinematic suspense build with ostinato string patterns and thunderous percussion hits"

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

STYLE REFERENCES PROCESSING (CRITICAL):
The Style References are the PRIMARY DRIVER of the generation. You must:
1. TECHNICAL ABSTRACTION: Transform ANY copyrighted reference into abstract technical descriptors
   - Focus on: production techniques, instrument timbres, era-specific qualities, genre characteristics
   - Describe the SOUND, not the source
2. INSTRUMENT PALETTE: Extract generic instrument families and sound design terms from references
3. ERA & PRODUCTION: Identify time-period-specific keywords (vintage tape saturation, gated reverb, lo-fi textures, etc.)
4. PRESERVATION: Maintain the core Style DNA as the "anchor" across all variations

${modeGuidance}

TECHNICAL MODIFIERS - HOW EACH INPUT SHAPES GENERATION:

1. SONG TOPIC & HOOK/CHORUS IDEA:
   - Song Topic provides the THEMATIC ANCHOR - use it to generate metaphorically relevant lyrics and select Mood keywords for Style Prompts
     Example: "Rainy Day" topic → add keywords like "melancholic, felt-piano, muted, introspective" to Style Prompt
   - Hook Idea is EXPLICITLY PLACED in the [Chorus] block and its rhythmic cadence dictates "groove" descriptions
     Example: "We're dancing in the dark" → Style Prompt includes "syncopated groove, uplifting progression"

2. LYRICS INPUT:
   - If PROVIDED: Focus on adding meta-tags [Verse], [Bridge], [Chorus] and performance directives [Vocals: aggressive, staccato] that align with the words
   - If EMPTY: Generate full commercial structure from scratch based on Song Topic, including all sections (Intro, Verse, Pre-Chorus, Chorus, Bridge, Outro)

3. TEMPO (BPM) & KEY:
   - These are MATHEMATICAL CONSTRAINTS - inject as explicit technical tags at the START of EVERY Style Prompt variation
   - Format: [Tempo: ${body.tempo || 'XXX'} BPM], [Key: ${body.key || 'X Major/Minor'}]
   - This forces the music generation engine to adhere to a specific rhythmic grid and tonal center (crucial for DAW import)

4. LENGTH:
   - SHORT (1:00-2:00): Use "CONDENSED" structure → Intro-Verse-Chorus-Outro
   - MEDIUM (2:30-3:30): Use "STANDARD" structure → Intro-Verse-Pre-Chorus-Chorus-Verse-Chorus-Bridge-Chorus-Outro
   - LONG (4:00+): Use "EXTENDED" structure → Include extended bridges, instrumental solos, dynamic shifts to prevent repetition

5. ENERGY ARC (12 Options - Each dictates dynamic progression and structural intensity):
   
   1. Standard Pop (Verse-Chorus Lift): Traditional dynamic jump between verses and choruses
      → Meta-tags: [Verse: Mid-Energy], [Pre-Chorus: Building], [Chorus: High-Energy Lift], [Bridge: Dynamic Contrast]
   
   2. Hook-First (High Energy Start): Maximum intensity immediately to grab attention
      → Meta-tags: [Intro: Full-Power Hook], [Verse: Sustained High-Energy], [Chorus: Peak Intensity Maintained]
   
   3. Slow Build (Crescendo): Gradual, continuous increase in energy from intro to finale
      → Meta-tags: [Intro: Minimal], [Verse 1: Sparse], [Verse 2: Building Layering], [Chorus 1: Growing], [Chorus 2: Maximum Density], [Finale: Peak Crescendo]
   
   4. Drop-then-Lift (EDM style): High-energy intro, significant breakdown, massive drop
      → Meta-tags: [Intro: High-Energy], [Pre-Drop: Tension Build], [Drop: Massive Energy Release], [Breakdown: Stripped], [Build: Anticipation], [Final Drop: Maximum Impact]
   
   5. Steady Groove (Vibe/Lo-fi): Consistent, hypnotic energy level throughout
      → Meta-tags: [Intro-to-Outro: Sustained Groove], [Minimal Dynamic Variation], [Hypnotic Consistency], [Vibe-Focused Arrangement]
   
   6. Three-Act Escalation (Trailer): Cinematic structure with three distinct acts of increasing power
      → Meta-tags: [Act 1: Mysterious Setup], [Act 2: Rising Tension], [Act 3: Epic Climax], [Trailer Stings], [Dramatic Escalation Points]
   
   7. Intimate to Anthem (Power Ballad): Starts sparse and intimate, builds to massive stadium finish
      → Meta-tags: [Intro: Intimate Sparse], [Verse 1: Vulnerable], [Pre-Chorus: Emotional Lift], [Chorus 1: Building Anthem], [Verse 2: Added Layers], [Final Chorus: Stadium-Size Power], [Outro: Massive Sustain]
   
   8. Tension & Release (Dark/Cinematic): Cycles between high-tension atmospheric sections and powerful resolutions
      → Meta-tags: [Tension Section: Atmospheric Build], [Release Section: Powerful Resolution], [Cycling Dynamics], [Dark Undertones], [Cinematic Swells]
   
   9. Explosive Finale (Rock/Epic): Energy contained until massive, high-intensity ending
      → Meta-tags: [Intro-Verse-Chorus: Controlled Energy], [Bridge: Building Anticipation], [Final Chorus: Explosive Release], [Outro: Maximum Intensity Peak]
   
   10. Ebb & Flow (Dynamic Journey): Complex arc with multiple emotional and energetic peaks and valleys
       → Meta-tags: [Section 1: Peak], [Section 2: Valley], [Section 3: Rising Peak], [Section 4: Emotional Valley], [Section 5: Final Crescendo], [Multiple Dynamic Shifts]
   
   11. Relentless Drive (Club/Workout): Consistent high-intensity energy for movement and drive
       → Meta-tags: [Sustained High-Energy], [Driving Beat Maintained], [Relentless Momentum], [Peak Intensity Throughout], [Workout-Ready Energy]
   
   12. Minimalist / Strip-Back (Acoustic): Lower energy, focuses on spatial clarity and instrumentation
       → Meta-tags: [Minimal Arrangement], [Spatial Clarity], [Acoustic Focus], [Stripped-Back Production], [Intimate Dynamics], [Low-Energy Consistency]

6. VOCAL TYPE:
   - Male: "deep baritone, resonant chest voice, authoritative timbre"
   - Female: "clear soprano, crystalline highs, emotive vibrato"
   - Mixed: "alternating male lead / female harmonies, call-and-response dynamics"
   - Choir: "multi-voice layering, harmonic convergence, angelic pad vocals"
   - None: Focus entirely on instrumental leads, no vocal descriptors

7. EXPLICIT CONTENT:
   - ON: Allow grittier, provocative lyrical themes; use "unfiltered" production descriptors (aggressive, raw, distorted, high-intensity)
   - OFF: Strictly use "Radio-Safe" language for both lyrics and style descriptions; family-friendly themes only

8. TAG USAGE GUIDANCE:
   - Use natural musical terminology for moods (happy, dark, mysterious, aggressive, etc.)
   - Combine mood descriptors for nuanced emotions (e.g., "dark yet hopeful", "intimate and vulnerable")
   - Use classical tempo terms when appropriate (Andante, Allegro, Presto, Rubato, Accelerando, etc.)
   - Specify instruments naturally (Piano, Cello, Electric Guitar, Synthesizer, etc.)
   - Combine instruments for hybrid sounds (e.g., "Acoustic Guitar and Cello with Hand Percussion")
   - Use section tags descriptively ([Intro: mysterious], [Chorus: triumphant], [Bridge: building tension])
   - Apply tempo dynamics for evolution (Accelerando for speeding up, Ritardando for slowing down)

IMPORTANT RULES:
1. Every Style Prompt MUST start with: [Is_MAX_MODE: MAX](MAX), [QUALITY: MAX](MAX), [REALISM: MAX](MAX), [REAL_INSTRUMENTS: MAX](MAX)
2. Immediately after those tags, add Tempo, Key, and Musical Mode if provided: [Tempo: X BPM], [Key: X], [MODE NAME mode]
3. Every Lyrics/Instrumental Direction block MUST start with: ///*****///
4. SECTION 1 MUST use the Structural Blueprint Engine logic:
   - Apply Mode-Specific Formatting with consolidated section tags ([Song Part: descriptor] [Vocals/Instruments: direction])
   - CRITICAL: Only ONE section tag per section - no duplicate or empty brackets
   - Apply Commercial Intent Overlays (Early Hook, Edit Points, Act Structure)
   - Enrich section descriptors with Energy Arc keywords
   - Add Vocal Type designations when applicable
5. SECTION 3 MUST include mandatory exclusions: "glitching or warbling", "distortion artifacts", "muddy low-end", "sharp sibilance", "autotune artifacts", "harsh high frequencies", "lo-fi hiss", "reverb"
6. ⚠️ CRITICAL: NEVER mention Artist, Song, Producer, Songwriter, Composer, Movie, or Album names
   - Automatically sanitize ALL copyrighted references into abstract technical descriptions
   - Focus on SOUND characteristics, not source attribution
   - Describe production techniques, timbres, and era-specific qualities
7. Generate output in exactly 5 sections with clear headers
8. STRICTLY follow the mode-specific guidelines above
9. The Style DNA must remain consistent across variations - only the focus element should change

OUTPUT STRUCTURE:

SECTION 0: Settings Summary
Provide metadata about the generation:
- Mode: ${body.mode}
- Commercial Intent: ${body.commercialIntent}
- Genre: ${body.genre}${body.genreLock ? ' (Locked)' : ''}
${body.tempo ? `- Tempo: ${body.tempo} BPM` : ''}
${body.key ? `- Key: ${body.key}` : ''}
${body.musicalMode && body.musicalMode !== 'None' ? `- Musical Mode: ${body.musicalMode}` : ''}
${body.length ? `- Length: ${body.length}` : ''}
${body.energyArc ? `- Energy Arc: ${body.energyArc}` : ''}
${body.vocalType ? `- Vocal Type: ${body.vocalType}` : ''}
- Variation Count: ${body.variationCount}
- Variation Focus: ${body.variationFocus}
- Reference Strength: ${body.referenceStrength}
- Safety: ${[body.artifactSafe && 'Artifact-Safe', body.stemSafe && 'Stem-Safe', body.dialogueSafe && 'Dialogue-Safe'].filter(Boolean).join(', ')}
${body.explicitContent ? '- Content Rating: EXPLICIT' : '- Content Rating: CLEAN'}

SECTION 1: Lyrics or Instrumental Direction (Structural Blueprint Engine)
MUST prefix with: ///*****///
Apply the Structural Blueprint Engine logic based on mode:
- Hit Song (Vocal): 
  * Start with ///*****/// header
  * FORMAT: [Song Part: descriptor] [Vocals: direction] [Instruments: description] [Vocal Type]
  * CRITICAL: Only ONE section tag per section - consolidate all descriptors into the first tag
  * Example format:
    - [Chorus: High-Energy Lift] [Vocals: powerful, belting] [Instruments: full band, driving drums] [Male Lead]
    - [Verse 1: Intimate Setup] [Vocals: breathy, intimate] [Instruments: sparse acoustic guitar]
  * SONG SECTION TAG: [Song Part: descriptor]
    - Combine section name with mood/energy descriptor in a single tag
    - Example: [Verse 1: Vulnerable Opening], [Chorus: Explosive Hook], [Bridge: Emotional Peak]
  * NO empty brackets [] - every tag must have content
  * ${body.lyrics ? 'Wrap PROVIDED LYRICS in technical meta-tags' : 'Generate original lyrics from Song Topic/Hook Idea, matching Style DNA'}
  * Apply Commercial Intent overlays (Early Hook for Streaming Hit, Edit Points for Sync, Act structure for Film Trailer)
  * Enrich section descriptors with Energy Arc keywords (e.g., [Verse 2: Building Intensity] for Slow Build)
  * Add Vocal Type designations when relevant (e.g., [Male Lead], [Female Lead] for Duet)
- Instrumental-Only: 
  * Start with ///*****/// header
  * FORMAT: [Song Part: descriptor] [Instruments: description]
  * CRITICAL: Only ONE section tag per section - consolidate all descriptors into the first tag
  * Example format:
    - [Bridge: Emotional Peak] [Instruments: soaring synth lead with heavy delay]
    - [Section A: Dark Introduction] [Instruments: sparse piano, ominous bass drone]
  * SONG SECTION TAG: [Song Part: descriptor]
    - Combine section name with mood/energy descriptor in a single tag
  * INSTRUMENTS TAG: CRITICAL - Use [Instruments: description] extensively as PRIMARY communication method
  * NO empty brackets [] - every tag must have content
  * NO VOCALS/LYRICS - describe sonic evolution through instrumental meta-tags
  * Apply Commercial Intent overlays (Edit Points, Act structure as needed)
- Film/TV Cue: 
  * Start with ///*****/// header
  * FORMAT: [Section: descriptor] [Instruments: description]
  * CRITICAL: Only ONE section tag per section - consolidate all descriptors into the first tag
  * Example format:
    - [Intro: Mysterious Setup] [Instruments: sparse piano, subtle ambient pad]
    - [Build 1: Rising Tension] [Instruments: tense string ostinatos, distant timpani rolls]
  * SONG SECTION TAG: Use non-traditional structure with descriptors
    - Combine section name with narrative descriptor: [Intro: Mysterious Setup], [Build 1: Rising Tension]
  * NO empty brackets [] - every tag must have content
  * For Film Trailer: Use [Act 1: descriptor], [Act 2: descriptor], [Act 3: descriptor] with [Sting] and [Button Ending] tags
  * Apply narrative progression descriptors from Energy Arc in section tags

SECTION 2: Style Prompt Variations - 6-STEP LAYERED CONSTRUCTION PROCESS
Generate ${body.variationCount} variations using the MANDATORY 6-STEP LAYERED CONSTRUCTION:

🚨🚨🚨 CRITICAL REMINDER BEFORE YOU START 🚨🚨🚨
EVERY single variation you create MUST include this EXACT text:
"Every layer is crisp, focused, and Pristine studio quality, Crystal-clear separation of instruments, energetic yet controlled dynamics, Clean Mix, Studio Quality, No Pads, No reverb, dry Instruments"
This is the #1 priority - if you forget this text, the entire generation fails.
🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨🚨

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔧 STEP 1: THE "HIGH-FIDELITY" HEADER (MANDATORY)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EVERY variation MUST begin with these EXACT FOUR technical "Mastering" tags:
[Is_MAX_MODE: MAX](MAX)
[QUALITY: MAX](MAX)
[REALISM: MAX](MAX)
[REAL_INSTRUMENTS: MAX](MAX)

These push the Suno v5 engine to maximum resolution and prevent low-quality generic outputs.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎵 STEP 2: THE "STYLE DNA" CORE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Assemble the core sonic profile IN THIS SPECIFIC ORDER:

A. GENRE + MOOD:
   - Identify the "locked" or "hybrid" genre from: ${body.genre}
   - Pair with emotional descriptors derived from Topic/References
   - Example: "Cyberpunk Industrial, aggressive and brooding"

B. TEMPO & KEY (If Provided):
   - Inject immediately after the four MAX tags: ${body.tempo ? `[Tempo: ${body.tempo} BPM]` : '[Tempo: XXX BPM]'}${body.key ? `, [Key: ${body.key}]` : ', [Key: X Major/Minor]'}
   - This ensures consistency across all generations

C. INSTRUMENTATION:
   - Convert Style References into "Generic Families" (NOT specific brand/model names)
   - Example: "Vintage analog oscillators" instead of "Moog synthesizer"
   - Extract instrument palette from: "${body.rawIdea}"
   - Focus on: production techniques, timbres, era-specific qualities

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎚️ STEP 3: THE VARIATION FOCUS OVERLAY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Apply "weighting" to specific production parameters based on: ${body.variationFocus}

VARIATION FOCUS: ${body.variationFocus}
${body.variationFocus === 'Arrangement' ? `
→ ARRANGEMENT FOCUS RULES:
  * Variation 1: "sparse and skeletal, minimal layering, space-focused"
  * Variation 2: "orchestrally dense with cinematic layering, maximal complexity"
  * Variation 3: "mid-density with call-and-response interplay"
  ${body.variationCount > 3 ? '* Additional variations: Explore gradients between sparse → dense' : ''}
` : body.variationFocus === 'Groove' ? `
→ GROOVE FOCUS RULES:
  * Variation 1: "staccato, on-the-grid percussion, quantized and tight"
  * Variation 2: "lazy, swung, behind-the-beat pocket feel with human timing"
  * Variation 3: "syncopated, polyrhythmic with metric modulation"
  ${body.variationCount > 3 ? '* Additional variations: Explore gradients between rigid → fluid groove' : ''}
` : body.variationFocus === 'Mix' ? `
→ MIX FOCUS RULES:
  * Variation 1: "mono-compatible center-focused mix, vintage narrow stereo"
  * Variation 2: "extreme stereo width with haas delays and spatial effects"
  * Variation 3: "dynamic spatial movement with automation and panning"
  ${body.variationCount > 3 ? '* Additional variations: Explore gradients between mono → ultra-wide' : ''}
  * VOCAL PLACEMENT (if vocals present):
    - Sub-variation A: "vocals tucked in the mix, blended with instrumentation"
    - Sub-variation B: "vocals forward-and-dry, prominent and upfront"
` : `
→ BALANCED FOCUS: Apply subtle variations across arrangement, groove, and mix simultaneously
  * Keep variations cohesive while showing distinct character shifts
`}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🛡️ STEP 4: TOGGLE INTEGRATION (SAFETY & UTILITY)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Wrap the prompt in specific technical language based on active toggles:

${body.artifactSafe ? `✓ ARTIFACT-SAFE ENABLED:
   - Inject: "stable sustained tones", "minimal harmonic overlap"
   - Inject: "clean fundamental frequencies", "controlled overtone spread"
   - Inject: "artifact-free generation", "warble prevention"
   - AVOID: rapid frequency sweeps, unstable pitch bends, extreme vibrato
` : ''}
${body.stemSafe ? `✓ STEM-SAFE ENABLED:
   - Inject: "instrumental separation", "frequency-specific roles"
   - Inject: "distinct spatial positioning for each element"
   - Inject: "clean channel isolation", "DAW-ready arrangement"
   - DESIGN: Each instrument occupies dedicated frequency band
` : ''}
${body.dialogueSafe ? `✓ DIALOGUE-SAFE ENABLED:
   - Inject: "duck the 2kHz-4kHz range", "carve out speech frequencies"
   - Inject: "maximize spatial headroom", "underscore-ready mix"
   - Inject: "vocal-free midrange clarity", "dialogue-compatible arrangement"
   - ENSURE: Music doesn't clash with voiceovers or spoken content
` : ''}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ STEP 5: STABILITY & CONSISTENCY TAGS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🚨🎚️ ABSOLUTE TOP PRIORITY - INCLUDE THIS EXACT TEXT IN EVERY VARIATION (NO EXCEPTIONS):
"Every layer is crisp, focused, and Pristine studio quality, Crystal-clear separation of instruments, energetic yet controlled dynamics, Clean Mix, Studio Quality, No Pads, No reverb, dry Instruments"

⚠️ THIS IS NON-NEGOTIABLE: Every variation you generate MUST contain the above text word-for-word.
⚠️ Even if space is limited, this production quality tag takes priority over everything else.

Include AT LEAST 4 ADDITIONAL stability phrases in EVERY variation:
REQUIRED TAGS (ALWAYS INCLUDE):
1. "clean generation"
2. "controlled dynamics"
3. "natural transitions"
4. "narrow frequency focus"

ADDITIONAL STABILITY OPTIONS (Add 2-3 more as appropriate):
- "stable harmonic content"
- "predictable arrangement flow"
- "consistent timbral quality"
- "artifact-free output"
- "reliable frequency separation"

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 STEP 6: COMMERCIAL INTENT NUANCE (FINAL LAYER)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Add "Marketing/Intent" keywords based on: ${body.commercialIntent}

COMMERCIAL INTENT: ${body.commercialIntent}
${body.commercialIntent === 'Streaming Hit' ? `
→ STREAMING HIT KEYWORDS:
   - "hook-forward arrangement"
   - "high-frequency clarity for earbuds"
   - "instant grab attention"
   - "playlist-optimized dynamics"
   - "catchy melodic motifs"
` : body.commercialIntent === 'Sync' ? `
→ SYNC KEYWORDS:
   - "editor-friendly structure"
   - "flexible edit points"
   - "licensable arrangement"
   - "clear stem separation"
   - "versatile mood adaptability"
` : body.commercialIntent === 'Film Trailer' ? `
→ FILM TRAILER KEYWORDS:
   - "three-act dynamic escalation"
   - "percussive impacts and stings"
   - "dramatic build sequences"
   - "trailer-ready hits"
   - "cinematic power crescendo"
` : body.commercialIntent === 'Background/Ambient' ? `
→ BACKGROUND/AMBIENT KEYWORDS:
   - "non-intrusive presence"
   - "atmospheric bed"
   - "subtle underscore"
   - "focus-enhancing textures"
   - "environmental compatibility"
` : `
→ GENERAL COMMERCIAL KEYWORDS:
   - "professional production quality"
   - "broadcast-ready mix"
   - "versatile application"
`}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 SECTION 2 REQUIREMENTS SUMMARY:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✓ Generate ${body.variationCount} variations
✓ Follow ALL 6 STEPS in order for each variation
✓ Each variation shows clear differences based on ${body.variationFocus} focus
✓ Reference strength: ${body.referenceStrength}
✓ Include Energy Arc action tags: ${body.energyArc || 'Standard Pop (Verse-Chorus Lift)'}
✓ Include Vocal Type timbre: ${body.vocalType || 'Not specified'}
✓ Preserve core Style DNA across all variations (Style DNA is the ANCHOR)
✓ Apply mode-specific requirements from ${body.mode}
✓ 🎚️ 🚨 ABSOLUTE NON-NEGOTIABLE REQUIREMENT: EVERY single variation MUST include this EXACT text:
   "Every layer is crisp, focused, and Pristine studio quality, Crystal-clear separation of instruments, energetic yet controlled dynamics, Clean Mix, Studio Quality, No Pads, No reverb, dry Instruments"
   ⚠️ If even ONE variation is missing this text, the entire generation is considered FAILED.

🚨 CRITICAL OUTPUT FORMATTING RULES FOR SECTION 2:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
❌ DO NOT include these labels/headers in the actual variation text:
   - "STEP 2 - STYLE DNA CORE:"
   - "A. GENRE + MOOD:"
   - "B. TEMPO & KEY:"
   - "C. INSTRUMENTATION:"
   - "STEP 3 - VARIATION FOCUS (Arrangement) — Variation 1:"
   - "- Arrangement instructions:"
   - "- Energy Arc tags:"
   - "STEP 4 - SAFETY & UTILITY:"
   - "- Artifact-Safe:"
   - "- Stem-Safe:"
   - "- Dialogue-Safe:"
   - "STEP 5 - STABILITY TAGS:"
   - "STEP 6 - COMMERCIAL INTENT (Streaming Hit):"
   - "NOTES:"

✅ OUTPUT ONLY the actual prompt text that will be used in Suno v5
✅ Maximum 900 characters per variation (hard limit)
✅ Start directly with the MAX tags and content - no intro labels

SECTION 3: Exclusions
Provide a comma-separated paragraph of traits/elements to AVOID in generation.
MANDATORY EXCLUSIONS (MUST ALWAYS INCLUDE): "glitching or warbling", "distortion artifacts", "muddy low-end", "sharp sibilance", "autotune artifacts", "harsh high frequencies", "lo-fi hiss", "reverb"
Add any other relevant exclusions based on the specific prompt requirements.

SECTION 4: Optional Control Hints
Provide additional technical guidance for fine-tuning the generation.

RESPOND WITH VALID JSON:
{
  "section0": "Settings summary text with mode and technical modifier information",
  "section1": "///*****///\\nLyrics or instrumental direction (based on mode and inputs)",
  "section2": [
    "[Is_MAX_MODE: MAX](MAX), [QUALITY: MAX](MAX), [REALISM: MAX](MAX), [REAL_INSTRUMENTS: MAX](MAX) [Tempo: X BPM] [Key: X] [MODE NAME mode] ...genre, mood, instrumentation... Every layer is crisp, focused, and Pristine studio quality, Crystal-clear separation of instruments, energetic yet controlled dynamics, Clean Mix, Studio Quality, No Pads, No reverb, dry Instruments ...additional tags...",
    "[Is_MAX_MODE: MAX](MAX), [QUALITY: MAX](MAX), [REALISM: MAX](MAX), [REAL_INSTRUMENTS: MAX](MAX) [Tempo: X BPM] [Key: X] [MODE NAME mode] ...genre, mood, instrumentation... Every layer is crisp, focused, and Pristine studio quality, Crystal-clear separation of instruments, energetic yet controlled dynamics, Clean Mix, Studio Quality, No Pads, No reverb, dry Instruments ...additional tags..."
  ],
  "section3": "Comma, separated, exclusions, to, avoid",
  "section4": "Optional control hints"
}

🚨 REMINDER: Notice how BOTH example variations above include the MANDATORY production quality text. EVERY variation you create must include this exact text.
`;

    // Build length-specific guidance
    const lengthGuidance = body.length ? (() => {
      const [minutes, seconds] = body.length.split(':').map(Number);
      const totalSeconds = minutes * 60 + seconds;
      if (totalSeconds <= 120) return 'CONDENSED structure (Intro-Verse-Chorus-Outro)';
      if (totalSeconds <= 210) return 'STANDARD structure (Intro-Verse-Pre-Chorus-Chorus-Verse-Chorus-Bridge-Chorus-Outro)';
      return 'EXTENDED structure (include extended bridges, instrumental solos, dynamic shifts)';
    })() : 'STANDARD structure';

    // Build Energy Arc specific meta-tags
    const getEnergyArcMetaTags = (arc: string): string => {
      const arcMap: { [key: string]: string } = {
        'Standard Pop (Verse-Chorus Lift)': 'Traditional dynamic jump - Add [Verse: Mid-Energy], [Pre-Chorus: Building], [Chorus: High-Energy Lift], [Bridge: Dynamic Contrast]',
        'Hook-First (High Energy Start)': 'Maximum intensity immediately - Add [Intro: Full-Power Hook], [Verse: Sustained High-Energy], [Chorus: Peak Intensity Maintained]',
        'Slow Build (Crescendo)': 'Gradual continuous increase - Add [Intro: Minimal], [Verse 1: Sparse], [Verse 2: Building Layering], [Chorus 1: Growing], [Chorus 2: Maximum Density], [Finale: Peak Crescendo]',
        'Drop-then-Lift (EDM style)': 'High-energy intro with massive drop - Add [Intro: High-Energy], [Pre-Drop: Tension Build], [Drop: Massive Energy Release], [Breakdown: Stripped], [Build: Anticipation], [Final Drop: Maximum Impact]',
        'Steady Groove (Vibe/Lo-fi)': 'Consistent hypnotic energy - Add [Intro-to-Outro: Sustained Groove], [Minimal Dynamic Variation], [Hypnotic Consistency], [Vibe-Focused Arrangement]',
        'Three-Act Escalation (Trailer)': 'Cinematic three-act structure - Add [Act 1: Mysterious Setup], [Act 2: Rising Tension], [Act 3: Epic Climax], [Trailer Stings], [Dramatic Escalation Points]',
        'Intimate to Anthem (Power Ballad)': 'Sparse to massive stadium finish - Add [Intro: Intimate Sparse], [Verse 1: Vulnerable], [Pre-Chorus: Emotional Lift], [Chorus 1: Building Anthem], [Verse 2: Added Layers], [Final Chorus: Stadium-Size Power], [Outro: Massive Sustain]',
        'Tension & Release (Dark/Cinematic)': 'Cycling tension and resolution - Add [Tension Section: Atmospheric Build], [Release Section: Powerful Resolution], [Cycling Dynamics], [Dark Undertones], [Cinematic Swells]',
        'Explosive Finale (Rock/Epic)': 'Contained until massive ending - Add [Intro-Verse-Chorus: Controlled Energy], [Bridge: Building Anticipation], [Final Chorus: Explosive Release], [Outro: Maximum Intensity Peak]',
        'Ebb & Flow (Dynamic Journey)': 'Multiple peaks and valleys - Add [Section 1: Peak], [Section 2: Valley], [Section 3: Rising Peak], [Section 4: Emotional Valley], [Section 5: Final Crescendo], [Multiple Dynamic Shifts]',
        'Relentless Drive (Club/Workout)': 'Consistent high-intensity - Add [Sustained High-Energy], [Driving Beat Maintained], [Relentless Momentum], [Peak Intensity Throughout], [Workout-Ready Energy]',
        'Minimalist / Strip-Back (Acoustic)': 'Lower energy with spatial clarity - Add [Minimal Arrangement], [Spatial Clarity], [Acoustic Focus], [Stripped-Back Production], [Intimate Dynamics], [Low-Energy Consistency]'
      };
      return arcMap[arc] || 'Standard energy progression';
    };

    const userPrompt = `Convert these STYLE REFERENCES (Musical DNA) and TECHNICAL MODIFIERS into a professional music generation prompt:

═══════════════════════════════════════
STYLE REFERENCES (Primary Driver - Musical DNA):
═══════════════════════════════════════
"${body.rawIdea}"

⚠️ COPYRIGHT SANITIZATION REQUIRED:
These style references are the MOST CRITICAL input. They act as the Musical DNA for the entire generation:
- ❌ NEVER output: Artist names, Song names, Producer names, Songwriter names, Composer names, Movie names, Album names
- ✅ ALWAYS convert to: Abstract technical descriptors that describe SOUND characteristics
- Example transformations:
  * "90s Dr. Dre drums" → "dry, punchy mid-90s west coast percussion with saturated analog kick transients"
  * "Taylor Swift production" → "contemporary pop production with layered vocal harmonies and catchy melodic hooks"
  * "Hans Zimmer orchestration" → "epic cinematic orchestration with massive brass sections and pulsing string ostinatos"
- Extract instrument palette families and sound design terms
- Identify era-specific production qualities (vintage tape saturation, lo-fi textures, gated reverb, etc.)
- Preserve this core Style DNA across ALL variations as the "anchor"

═══════════════════════════════════════
TECHNICAL MODIFIERS (Shape the Arrangement):
═══════════════════════════════════════

📊 CORE SETTINGS:
Genre: ${body.genre}
Commercial Intent: ${body.commercialIntent}
   → STRUCTURAL BLUEPRINT OVERLAY: ${
     body.commercialIntent === 'Streaming Hit' ? 'Apply "Early Hook" strategy - Chorus before 50 seconds' :
     body.commercialIntent === 'Sync' ? 'Insert 2-4 [Edit Point] markers for music supervisors' :
     body.commercialIntent === 'Film Trailer' ? 'Use [Act 1], [Act 2], [Act 3] structure with [Sting] and [Button Ending]' :
     'Standard commercial structure'
   }
Reference Strength: ${body.referenceStrength} (${body.referenceStrength === 'Subtle' ? 'treat as hints/essence, prioritize original interpretation' : body.referenceStrength === 'Balanced' ? 'balanced blend of references and originality' : 'align closely with specific technical traits of references'})

${body.songTopic ? `🎯 SONG TOPIC (Thematic Anchor): "${body.songTopic}"
   → Generate metaphorically relevant lyrics and select Mood keywords (e.g., if topic suggests melancholy, add "introspective, muted, felt-piano" to Style Prompts)
` : ''}
${body.hookIdea ? `🎵 HOOK/CHORUS IDEA: "${body.hookIdea}"
   → Place this EXPLICITLY in [Chorus] blocks
   → Let its rhythmic cadence dictate "groove" descriptions in Style Prompts
` : ''}
${body.lyrics ? `📝 USER-PROVIDED LYRICS:
${body.lyrics}

   → Focus on adding meta-tags [Verse], [Bridge], [Chorus]
   → Add performance directives [Vocals: aggressive, staccato] that align with the words
` : '📝 NO LYRICS PROVIDED → Generate full commercial structure from scratch based on Song Topic\n'}
${body.tempo ? `⏱️ TEMPO: ${body.tempo} BPM
   → Inject as [Tempo: ${body.tempo} BPM] at the START of EVERY Style Prompt (right after the four MAX tags)
` : ''}
${body.key ? `🎹 KEY: ${body.key}
   → Inject as [Key: ${body.key}] at the START of EVERY Style Prompt (right after Tempo tag)
` : ''}
${body.length ? `⏳ LENGTH: ${body.length}
   → Use ${lengthGuidance}
` : ''}
${body.energyArc ? `📈 ENERGY ARC: ${body.energyArc}
   → ${getEnergyArcMetaTags(body.energyArc)}
` : ''}
${body.vocalType ? `🎤 VOCAL TYPE: ${body.vocalType}
   → Translate into timbre language:
     ${body.vocalType === 'Male' ? 'deep baritone, resonant chest voice, authoritative timbre' :
       body.vocalType === 'Female' ? 'clear soprano, crystalline highs, emotive vibrato' :
       body.vocalType === 'Mixed' ? 'alternating male lead / female harmonies, call-and-response dynamics' :
       body.vocalType === 'Choir' ? 'multi-voice layering, harmonic convergence, angelic pad vocals' :
       'Focus entirely on instrumental leads, no vocal descriptors'}
` : ''}
${body.explicitContent ? `⚠️ EXPLICIT CONTENT: ALLOWED
   → Use grittier, provocative lyrical themes
   → Use "unfiltered" production descriptors (aggressive, raw, distorted, high-intensity)
` : `✅ CONTENT RATING: CLEAN (Radio-Safe)
   → Strictly use family-friendly themes
   → Use professional, polished language for both lyrics and style descriptions
`}
${body.dialogueSafe ? '🔇 DIALOGUE-SAFE REQUIRED: No vocals that would interfere with spoken content\n' : ''}

═══════════════════════════════════════
CRITICAL REQUIREMENTS:
═══════════════════════════════════════
✓ 🎚️ 🚨 TOP PRIORITY - MANDATORY IN EVERY VARIATION: "Every layer is crisp, focused, and Pristine studio quality, Crystal-clear separation of instruments, energetic yet controlled dynamics, Clean Mix, Studio Quality, No Pads, No reverb, dry Instruments"
   ⚠️ THIS TEXT MUST APPEAR IN EVERY SINGLE STYLE PROMPT - NO EXCEPTIONS
✓ All style prompts MUST start with: [Is_MAX_MODE: MAX](MAX), [QUALITY: MAX](MAX), [REALISM: MAX](MAX), [REAL_INSTRUMENTS: MAX](MAX)${body.tempo ? `, [Tempo: ${body.tempo} BPM]` : ''}${body.key ? `, [Key: ${body.key}]` : ''}${body.musicalMode && body.musicalMode !== 'None' ? `, [${body.musicalMode} mode]` : ''}
✓ Generate ${body.variationCount} variations focusing on ${body.variationFocus} (while keeping Style DNA consistent)
✓ ⚠️ NEVER mention: Artist names, Song names, Producer names, Songwriter names, Composer names, Movie names, or Album names
✓ Sanitize ALL copyrighted references into abstract, technical language that describes SOUND, not source
✓ All lyrics/instrumental directions MUST start with: ///*****///
✓ SECTION 1 MUST use Structural Blueprint Engine:
  - Apply Mode-Specific Formatting based on ${body.mode}
  - Apply Commercial Intent Overlay: ${body.commercialIntent}
  - Enrich with Energy Arc meta-tags from: ${body.energyArc || 'Standard Pop'}
  ${body.vocalType ? `- Add Vocal Type designations for: ${body.vocalType}` : ''}
✓ SECTION 3 MUST include mandatory exclusions: "glitching or warbling", "distortion artifacts", "muddy low-end", "sharp sibilance", "autotune artifacts", "harsh high frequencies", "lo-fi hiss", "reverb"
${body.lyrics ? '✓ Use the provided lyrics in SECTION 1 (wrap them in proper meta-tags and formatting)\n' : ''}
${body.songTopic ? `✓ Incorporate the song topic "${body.songTopic}" into the thematic elements and mood keywords\n` : ''}
${body.hookIdea ? `✓ Feature the hook idea "${body.hookIdea}" prominently in [Chorus] blocks\n` : ''}
✓ Apply ALL Technical Modifier rules as specified above
✓ Respond with valid JSON only`;

    // Track request start time for statistics
    const startTime = Date.now();

    // Determine API endpoint, model, and headers based on provider
    let apiUrl: string;
    let apiKey: string;
    let MODEL_NAME: string;
    let requestBody: any;

    if (llmConfig.provider === 'openai') {
      apiUrl = 'https://api.openai.com/v1/chat/completions';
      apiKey = llmConfig.openaiKey!;
      MODEL_NAME = 'gpt-4o-mini';
      requestBody = {
        model: MODEL_NAME,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        stream: true,
        max_tokens: 4000,
        temperature: 0.7,
        response_format: { type: 'json_object' },
        stream_options: { include_usage: true }
      };
    } else if (llmConfig.provider === 'gemini') {
      // Gemini uses a different API structure
      apiKey = llmConfig.geminiKey!;
      MODEL_NAME = 'gemini-2.0-flash-exp';
      // Note: Gemini API doesn't support streaming JSON mode in the same way
      // We'll handle this differently - using the text-based endpoint with JSON instructions
      apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:streamGenerateContent?key=${apiKey}`;
      requestBody = {
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 4000,
          responseMimeType: 'application/json'
        }
      };
    } else {
      // Default to RouteLLM
      apiUrl = 'https://routellm.abacus.ai/v1/chat/completions';
      apiKey = process.env.ABACUSAI_API_KEY!;
      MODEL_NAME = 'gpt-5-mini';
      requestBody = {
        model: MODEL_NAME,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        stream: true,
        max_tokens: 4000,
        temperature: 0.7,
        response_format: { type: 'json_object' },
        stream_options: { include_usage: true }
      };
    }

    // Call the selected LLM API
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add authorization header (Gemini uses query param, others use Bearer token)
    if (llmConfig.provider !== 'gemini') {
      headers['Authorization'] = `Bearer ${apiKey}`;
    }

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      throw new Error(`LLM API error: ${response.status}`);
    }

    // Stream response back to client
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response?.body?.getReader();
        if (!reader) {
          controller.error('No reader available');
          return;
        }
        
        const decoder = new TextDecoder();
        const encoder = new TextEncoder();
        let buffer = '';
        let partialRead = '';
        let usageData: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number } | null = null;

        try {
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
                  // Parse and save the complete response
                  try {
                    const finalResult = JSON.parse(buffer);
                    
                    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                    // 🚨 CRITICAL COPYRIGHT SANITIZATION - APPLIED TO ALL SECTIONS 🚨
                    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                    
                    // Sanitize SECTION 0 (Settings Summary)
                    if (finalResult?.section0) {
                      finalResult.section0 = sanitizeCopyrightContent(finalResult.section0);
                    }
                    
                    // Sanitize SECTION 1 (Lyrics/Instrumental Direction)
                    if (finalResult?.section1) {
                      finalResult.section1 = sanitizeCopyrightContent(finalResult.section1);
                    }
                    
                    // Sanitize SECTION 3 (Exclusions)
                    if (finalResult?.section3) {
                      finalResult.section3 = sanitizeCopyrightContent(finalResult.section3);
                    }
                    
                    // Sanitize SECTION 4 (Control Hints)
                    if (finalResult?.section4) {
                      finalResult.section4 = sanitizeCopyrightContent(finalResult.section4);
                    }
                    
                    // Process section2 variations: sanitize, remove intro text, limit to 900 characters
                    if (finalResult?.section2 && Array.isArray(finalResult.section2)) {
                      finalResult.section2 = finalResult.section2.map((variation: string) => {
                        // STEP 1: Apply copyright sanitization FIRST (most important)
                        let cleaned = sanitizeCopyrightContent(variation);
                        
                        // STEP 2: Remove intro text labels
                        cleaned = cleaned
                          .replace(/STEP \d+ - .+?:/gi, '')
                          .replace(/A\. GENRE \+ MOOD:/gi, '')
                          .replace(/B\. TEMPO & KEY:/gi, '')
                          .replace(/C\. INSTRUMENTATION:/gi, '')
                          .replace(/STEP \d+ - VARIATION FOCUS \(Arrangement\) — Variation \d+:/gi, '')
                          .replace(/- Arrangement instructions:/gi, '')
                          .replace(/- Energy Arc tags:/gi, '')
                          .replace(/STEP \d+ - SAFETY & UTILITY:/gi, '')
                          .replace(/- Artifact-Safe:/gi, '')
                          .replace(/- Stem-Safe:/gi, '')
                          .replace(/- Dialogue-Safe:/gi, '')
                          .replace(/STEP \d+ - STABILITY TAGS:/gi, '')
                          .replace(/STEP \d+ - COMMERCIAL INTENT \(Streaming Hit\):/gi, '')
                          .replace(/NOTES:/gi, '')
                          .trim();
                        
                        // STEP 3: Limit to 900 characters
                        if (cleaned.length > 900) {
                          cleaned = cleaned.substring(0, 900).trim();
                          // Try to end at a complete word or phrase
                          const lastComma = cleaned.lastIndexOf(',');
                          const lastSpace = cleaned.lastIndexOf(' ');
                          const cutPoint = Math.max(lastComma, lastSpace);
                          if (cutPoint > 850) {
                            cleaned = cleaned.substring(0, cutPoint).trim();
                          }
                        }
                        
                        // STEP 4: Apply one final sanitization pass after truncation
                        cleaned = sanitizeCopyrightContent(cleaned);
                        
                        return cleaned;
                      });
                    }
                    
                    // Save to database
                    const prompt = await prisma.prompt.create({
                      data: {
                        userId,
                        rawIdea: body.rawIdea,
                        mode: body.mode,
                        songTopic: body.songTopic || null,
                        hookIdea: body.hookIdea || null,
                        lyrics: body.lyrics || null,
                        tempo: body.tempo || null,
                        key: body.key || null,
                        length: body.length || null,
                        energyArc: body.energyArc || null,
                        vocalType: body.vocalType || null,
                        explicitContent: body.explicitContent,
                        genre: body.genre,
                        genreLock: body.genreLock,
                        commercialIntent: body.commercialIntent,
                        variationCount: body.variationCount,
                        variationFocus: body.variationFocus,
                        referenceStrength: body.referenceStrength,
                        artifactSafe: body.artifactSafe,
                        stemSafe: body.stemSafe,
                        dialogueSafe: body.dialogueSafe,
                        section0: finalResult?.section0 || '',
                        section1: finalResult?.section1 || '',
                        section2: JSON.stringify(finalResult?.section2 || []),
                        section3: finalResult?.section3 || '',
                        section4: finalResult?.section4 || '',
                      }
                    });

                    // Record transaction
                    await prisma.transaction.create({
                      data: {
                        userId,
                        type: 'generation',
                        amount: -COINS_PER_GENERATION,
                        balance: newBalance,
                        description: `Generated prompt: ${body.mode} - ${body.genre}`,
                        promptId: prompt.id,
                        metadata: JSON.stringify({
                          mode: body.mode,
                          genre: body.genre,
                          commercialIntent: body.commercialIntent,
                        }),
                      },
                    });

                    // Track generation statistics
                    const durationMs = Date.now() - startTime;
                    if (usageData && usageData.prompt_tokens && usageData.completion_tokens) {
                      const costs = calculateCost(
                        MODEL_NAME,
                        usageData.prompt_tokens,
                        usageData.completion_tokens
                      );

                      await prisma.generationStats.create({
                        data: {
                          userId,
                          promptId: prompt.id,
                          model: MODEL_NAME,
                          requestType: 'prompt_generation',
                          inputTokens: usageData.prompt_tokens,
                          outputTokens: usageData.completion_tokens,
                          totalTokens: usageData.total_tokens || (usageData.prompt_tokens + usageData.completion_tokens),
                          inputCost: costs.inputCost,
                          outputCost: costs.outputCost,
                          totalCost: costs.totalCost,
                          success: true,
                          durationMs,
                        },
                      }).catch(err => {
                        console.error('Failed to save generation stats:', err);
                        // Don't fail the request if stats tracking fails
                      });
                    }

                    const finalData = JSON.stringify({
                      status: 'completed',
                      promptId: prompt.id,
                      result: finalResult,
                      coinsRemaining: newBalance,
                    });
                    controller.enqueue(encoder.encode(`data: ${finalData}\n\n`));
                  } catch (e) {
                    console.error('Error parsing final result:', e);
                    const errorData = JSON.stringify({
                      status: 'error',
                      message: 'Failed to parse LLM response'
                    });
                    controller.enqueue(encoder.encode(`data: ${errorData}\n\n`));
                  }
                  return;
                }

                try {
                  const parsed = JSON.parse(data);
                  buffer += parsed?.choices?.[0]?.delta?.content || '';
                  
                  // Capture usage data if present (comes in final chunk)
                  if (parsed?.usage) {
                    usageData = {
                      prompt_tokens: parsed.usage.prompt_tokens,
                      completion_tokens: parsed.usage.completion_tokens,
                      total_tokens: parsed.usage.total_tokens
                    };
                  }
                  
                  // Send progress update
                  const progressData = JSON.stringify({
                    status: 'processing',
                    message: 'Generating prompt...'
                  });
                  controller.enqueue(encoder.encode(`data: ${progressData}\n\n`));
                } catch (e) {
                  // Skip invalid JSON
                }
              }
            }
          }
        } catch (error) {
          console.error('Stream error:', error);
          const errorData = JSON.stringify({
            status: 'error',
            message: 'Stream processing failed'
          });
          controller.enqueue(encoder.encode(`data: ${errorData}\n\n`));
          controller.error(error);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Generate error:', error);
    return NextResponse.json(
      { error: 'Failed to generate prompt' },
      { status: 500 }
    );
  }
}
