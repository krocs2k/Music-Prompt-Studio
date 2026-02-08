export const MODES = [
  'Hit Song (Vocal)',
  'Instrumental-Only',
  'Film/TV Cue (Underscore)'
] as const

export const GENRES = [
  'Pop',
  'Rock',
  'Hip Hop',
  'R&B',
  'Country',
  'Electronic/EDM',
  'Dance',
  'House',
  'Techno',
  'Dubstep',
  'Drum & Bass',
  'Trap',
  'Jazz',
  'Blues',
  'Soul',
  'Funk',
  'Disco',
  'Reggae',
  'Ska',
  'Punk',
  'Metal',
  'Alternative',
  'Indie',
  'Folk',
  'Acoustic',
  'Classical',
  'Orchestral',
  'Film Score',
  'Ambient',
  'New Age',
  'World',
  'Latin',
  'Afrobeat',
  'K-Pop',
  'J-Pop',
  'Gospel',
  'Christian',
  'Lo-fi',
  'Chillwave',
  'Synthwave',
  'Vaporwave',
  'Experimental'
] as const

export const COMMERCIAL_INTENTS = [
  'Streaming Hit',
  'Radio',
  'Commercial/Ad',
  'Sync (TV/Film)',
  'Film Trailer',
  'Artist Demo',
  'Podcast Intro',
  'Background Music'
] as const

export const VARIATION_FOCUS = [
  'Arrangement',
  'Groove',
  'Harmony',
  'Texture',
  'Mix'
] as const

export const REFERENCE_STRENGTH = [
  'Subtle',
  'Balanced',
  'Strong'
] as const

export type PromptFormData = {
  rawIdea: string
  mode: typeof MODES[number]
  songTopic?: string
  hookIdea?: string
  lyrics?: string
  tempo?: string
  key?: string
  length?: string
  energyArc?: string
  vocalType?: string
  explicitContent: boolean
  genre: string
  genreLock: boolean
  commercialIntent: typeof COMMERCIAL_INTENTS[number]
  variationCount: number
  variationFocus: typeof VARIATION_FOCUS[number]
  referenceStrength: typeof REFERENCE_STRENGTH[number]
  artifactSafe: boolean
  stemSafe: boolean
  dialogueSafe: boolean
  musicalMode?: string
}

export type GeneratedPrompt = {
  section0: string | null
  section1: string | null
  section2: string | null
  section3: string | null
  section4: string | null
}