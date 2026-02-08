import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { calculateCost } from '@/lib/api-pricing';
import { getLLMConfig } from '@/lib/integration-utils';

export const dynamic = 'force-dynamic';

interface LyricsRequest {
  rawIdea: string;
  mode: string;
  songTopic?: string;
  hookIdea?: string;
  genre: string;
}

// Import the same copyright sanitization function from generate route
// (In production, this should be extracted to a shared utility file)
interface CopyrightPattern {
  pattern: RegExp;
  replacement: string;
}

const COPYRIGHT_PATTERNS: CopyrightPattern[] = [
  // POP/CONTEMPORARY ARTISTS
  { pattern: /\b(taylor swift|t\.?s\.?|swift(?!ly)|tswift)\b/gi, replacement: 'contemporary pop style' },
  { pattern: /\b(billie eilish|eilish)\b/gi, replacement: 'intimate breathy vocals' },
  { pattern: /\b(drake|drizzy)\b/gi, replacement: 'melodic rap style' },
  { pattern: /\b(beyonc[eé]|queen bey)\b/gi, replacement: 'powerful R&B vocals' },
  { pattern: /\b(ariana grande|ari|grande)\b/gi, replacement: 'high-register pop vocals' },
  { pattern: /\b(the weeknd|weeknd|abel tesfaye)\b/gi, replacement: 'dark R&B style' },
  { pattern: /\b(ed sheeran|sheeran)\b/gi, replacement: 'acoustic pop style' },
  { pattern: /\b(adele|adkins)\b/gi, replacement: 'soul-influenced ballads' },
  { pattern: /\b(dua lipa|lipa)\b/gi, replacement: 'disco-pop style' },
  { pattern: /\b(olivia rodrigo|rodrigo)\b/gi, replacement: 'alt-pop emotional delivery' },
  { pattern: /\b(bad bunny|benito)\b/gi, replacement: 'reggaeton style' },
  { pattern: /\b(post malone|posty)\b/gi, replacement: 'melodic hip-hop' },
  
  // CLASSIC ROCK/BANDS
  { pattern: /\b(the beatles|beatles|fab four)\b/gi, replacement: 'classic 60s rock' },
  { pattern: /\b(led zeppelin|zeppelin|zep)\b/gi, replacement: 'heavy blues-rock' },
  { pattern: /\b(pink floyd|floyd)\b/gi, replacement: 'progressive rock' },
  { pattern: /\b(queen|freddie mercury)\b/gi, replacement: 'theatrical rock' },
  { pattern: /\b(the rolling stones|rolling stones|stones)\b/gi, replacement: 'raw blues-rock' },
  { pattern: /\b(nirvana|kurt cobain)\b/gi, replacement: 'grunge style' },
  { pattern: /\b(metallica|james hetfield)\b/gi, replacement: 'thrash metal' },
  { pattern: /\b(ac[\/-]?dc|acdc)\b/gi, replacement: 'hard rock' },
  { pattern: /\b(fleetwood mac|stevie nicks)\b/gi, replacement: 'soft rock' },
  { pattern: /\b(u2|bono)\b/gi, replacement: 'anthemic rock' },
  
  // HIP-HOP/RAP
  { pattern: /\b(dr\.?\s?dre|dre)\b/gi, replacement: 'west coast hip-hop' },
  { pattern: /\b(kanye west|kanye|ye)\b/gi, replacement: 'experimental hip-hop' },
  { pattern: /\b(kendrick lamar|kendrick|k\.?dot)\b/gi, replacement: 'conscious rap' },
  { pattern: /\b(j\.?\s?cole|cole)\b/gi, replacement: 'introspective rap' },
  { pattern: /\b(travis scott|la flame)\b/gi, replacement: 'psychedelic trap' },
  { pattern: /\b(cardi b|cardi)\b/gi, replacement: 'aggressive trap' },
  { pattern: /\b(megan thee stallion|megan)\b/gi, replacement: 'southern rap' },
  { pattern: /\b(lil nas x|montero)\b/gi, replacement: 'genre-blending style' },
  
  // CLASSIC/JAZZ/SOUL
  { pattern: /\b(michael jackson|mj|king of pop)\b/gi, replacement: 'polished pop-funk' },
  { pattern: /\b(whitney houston|houston)\b/gi, replacement: 'gospel-influenced vocals' },
  { pattern: /\b(marvin gaye|gaye)\b/gi, replacement: 'smooth soul' },
  { pattern: /\b(aretha franklin|franklin|queen of soul)\b/gi, replacement: 'gospel-rooted soul' },
  { pattern: /\b(stevie wonder|wonder)\b/gi, replacement: 'funk-soul' },
  { pattern: /\b(prince|the artist)\b/gi, replacement: 'funk-rock' },
  
  // FAMOUS SONGS
  { pattern: /\b(bohemian rhapsody|rhapsody)\b/gi, replacement: 'operatic rock' },
  { pattern: /\b(thriller|beat it|billie jean)\b/gi, replacement: 'polished 80s pop' },
  { pattern: /\b(stairway to heaven|stairway)\b/gi, replacement: 'progressive rock ballad' },
  { pattern: /\b(smells like teen spirit|teen spirit)\b/gi, replacement: 'grunge anthem' },
  { pattern: /\b(imagine|yesterday|hey jude)\b/gi, replacement: 'classic ballad' },
  { pattern: /\b(shape of you|thinking out loud)\b/gi, replacement: 'acoustic pop' },
  { pattern: /\b(bad guy|bury a friend)\b/gi, replacement: 'minimalist dark pop' },
  { pattern: /\b(old town road|panini)\b/gi, replacement: 'country-trap fusion' },
  { pattern: /\b(blinding lights|starboy)\b/gi, replacement: '80s synth-pop' },
  
  // Catch-all patterns
  { pattern: /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)'s\s+style\b/gi, replacement: 'characteristic style' },
  { pattern: /\blike\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\b/gi, replacement: 'similar to that genre' },
];

function sanitizeCopyrightContent(text: string): string {
  if (!text) return text;
  
  let sanitized = text;
  let changesMade = true;
  let passCount = 0;
  const MAX_PASSES = 3;
  
  while (changesMade && passCount < MAX_PASSES) {
    changesMade = false;
    const beforeSanitization = sanitized;
    
    for (const { pattern, replacement } of COPYRIGHT_PATTERNS) {
      const newText = sanitized.replace(pattern, replacement);
      if (newText !== sanitized) {
        changesMade = true;
        sanitized = newText;
      }
    }
    
    if (sanitized !== beforeSanitization) {
      changesMade = true;
    }
    
    passCount++;
  }
  
  sanitized = sanitized
    .replace(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)'s\s+(vocals?|style|sound)/gi, 'characteristic $2')
    .replace(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)-(?:style|inspired|influenced|type)\b/gi, 'stylistic')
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

    const userId = (session.user as any)?.id;
    const body: LyricsRequest = await request.json();
    
    // Fetch LLM configuration from database
    const llmConfig = await getLLMConfig();
    
    // Track request start time for statistics
    const startTime = Date.now();

    const systemPrompt = `You are an award-winning lyricist and songwriter. Your task is to generate compelling, original lyrics based on the user's style references and context.

⚠️ CRITICAL COPYRIGHT RULE:
- NEVER mention artist names, song names, band names, or any copyrighted references in the lyrics
- Focus on creating ORIGINAL content inspired by musical styles, not specific artists
- Use generic descriptors like "upbeat pop", "emotional ballad", "rock anthem" instead of artist names`;


    const userPrompt = `Generate original song lyrics based on:

Style References: ${body.rawIdea}
Mode: ${body.mode}
Genre: ${body.genre}
${body.songTopic ? `Song Topic: ${body.songTopic}` : ''}
${body.hookIdea ? `Hook/Chorus Idea: ${body.hookIdea}` : ''}

Requirements:
- Create original, creative lyrics
- Follow standard song structure (Verse, Pre-Chorus, Chorus, Bridge)
- Match the style and mood described in the references
- If a hook idea is provided, incorporate it into the choruses
- If a song topic is provided, center the lyrics around that theme
- Format with clear section markers like [Verse 1], [Chorus], etc.
- Return ONLY the lyrics, no additional explanation`;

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
        max_tokens: 10000,
        temperature: 0.8,
      };
    } else if (llmConfig.provider === 'gemini') {
      apiKey = llmConfig.geminiKey!;
      MODEL_NAME = 'gemini-2.0-flash-exp';
      apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${apiKey}`;
      requestBody = {
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }]
          }
        ],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 10000,
        }
      };
    } else {
      // Default to RouteLLM with Gemini 2.5 Flash
      apiUrl = 'https://routellm.abacus.ai/v1/chat/completions';
      apiKey = process.env.ABACUSAI_API_KEY!;
      MODEL_NAME = 'gemini-2.5-flash';
      requestBody = {
        model: MODEL_NAME,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 10000,
        temperature: 0.8,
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
      const errorText = await response.text();
      console.error('LLM API error:', response.status, errorText);
      throw new Error(`LLM API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    
    // Extract lyrics based on provider format
    let lyrics: string;
    let usageData: any;

    if (llmConfig.provider === 'gemini') {
      // Gemini response format
      lyrics = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      usageData = data?.usageMetadata ? {
        prompt_tokens: data.usageMetadata.promptTokenCount,
        completion_tokens: data.usageMetadata.candidatesTokenCount,
        total_tokens: data.usageMetadata.totalTokenCount,
      } : null;
    } else {
      // OpenAI/RouteLLM response format
      lyrics = data?.choices?.[0]?.message?.content || '';
      usageData = data?.usage;
    }

    if (!lyrics) {
      console.error('No lyrics in response:', JSON.stringify(data));
      throw new Error('No lyrics generated');
    }

    // 🚨 APPLY COPYRIGHT SANITIZATION TO LYRICS (Pass 1) 🚨
    lyrics = sanitizeCopyrightContent(lyrics);

    // ✨ REFINEMENT STEP: Improve flow and quality ✨
    console.log('Starting lyrics refinement step...');
    
    const refinementSystemPrompt = `You are a professional lyrics editor and flow expert. Your job is to refine and improve the flow, rhythm, and overall quality of song lyrics while maintaining their original meaning and style.`;
    
    const refinementUserPrompt = `Please refine and give better flow to the following lyrics. Improve the rhythm, word choice, and overall readability while keeping the same theme, mood, and structure. Do not change the section markers (like [Verse 1], [Chorus], etc.). Return ONLY the refined lyrics with no additional explanation.

Original Lyrics:
${lyrics}`;

    // Use the same LLM configuration for refinement
    let refinementRequestBody: any;
    
    if (llmConfig.provider === 'gemini') {
      refinementRequestBody = {
        contents: [
          {
            role: 'user',
            parts: [{ text: `${refinementSystemPrompt}\n\n${refinementUserPrompt}` }]
          }
        ],
        generationConfig: {
          temperature: 0.7, // Slightly lower temperature for more controlled refinement
          maxOutputTokens: 10000,
        }
      };
    } else {
      // OpenAI/RouteLLM format
      refinementRequestBody = {
        model: MODEL_NAME,
        messages: [
          { role: 'system', content: refinementSystemPrompt },
          { role: 'user', content: refinementUserPrompt }
        ],
        max_tokens: 10000,
        temperature: 0.7, // Slightly lower temperature for more controlled refinement
      };
    }

    // Call LLM for refinement
    const refinementResponse = await fetch(apiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(refinementRequestBody),
    });

    if (!refinementResponse.ok) {
      const errorText = await refinementResponse.text();
      console.error('Refinement API error:', refinementResponse.status, errorText);
      // If refinement fails, continue with original lyrics
      console.log('Refinement failed, using original lyrics');
    } else {
      const refinementData = await refinementResponse.json();
      
      // Extract refined lyrics
      let refinedLyrics: string;
      if (llmConfig.provider === 'gemini') {
        refinedLyrics = refinementData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      } else {
        refinedLyrics = refinementData?.choices?.[0]?.message?.content || '';
      }

      if (refinedLyrics) {
        console.log('Lyrics refinement successful');
        lyrics = refinedLyrics;
        
        // 🚨 APPLY COPYRIGHT SANITIZATION AGAIN (Pass 2 - Safety check) 🚨
        lyrics = sanitizeCopyrightContent(lyrics);
      } else {
        console.log('No refined lyrics in response, using original');
      }
    }

    // Track generation statistics
    const durationMs = Date.now() - startTime;
    
    if (usageData && usageData.prompt_tokens && usageData.completion_tokens && userId) {
      const costs = calculateCost(
        MODEL_NAME,
        usageData.prompt_tokens,
        usageData.completion_tokens
      );

      await prisma.generationStats.create({
        data: {
          userId,
          promptId: null, // Lyrics generation doesn't create a prompt record
          model: MODEL_NAME,
          requestType: 'lyrics_generation',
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

    return NextResponse.json({ lyrics });
  } catch (error) {
    console.error('Generate lyrics error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to generate lyrics';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
